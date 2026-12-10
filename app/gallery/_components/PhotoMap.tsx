
"use client";

import { useEffect, useRef, useState } from "react";
import type { WorkshopDTO } from "../../types/workshop-dto";

// ЛР № 3: описываем типы API Яндекс Карт.
type YandexPlacemark = {
  events?: {
    add: (eventName: string, handler: () => void) => void;
  };
};

type YandexClusterer = {
  add: (placemarks: YandexPlacemark[]) => void;
};

type YandexMapInstance = {
  geoObjects: {
    add: (object: YandexPlacemark | YandexClusterer) => void;
  };
  // ЛР № 4: API карты пересчитывает отображение после изменения контейнера.
  container: {
    fitToViewport: () => void;
  };
  destroy: () => void;
};

type YandexMapsApi = {
  ready: (callback: () => void) => void;
  Map: new (
    element: HTMLElement,
    state: {
      center: number[];
      zoom: number;
    }
  ) => YandexMapInstance;
  Placemark: new (
    coordinates: number[],
    properties: Record<string, string>,
    options?: Record<string, unknown>
  ) => YandexPlacemark;
  Clusterer: new (options?: Record<string, unknown>) => YandexClusterer;
};

// ЛР № 3: тип API Яндекс Карт для window.
declare global {
  interface Window {
    ymaps?: YandexMapsApi;
  }
}

type PhotoMapProps = {
  workshops: WorkshopDTO[];
  onSelect: (workshop: WorkshopDTO) => void;
};

// ЛР № 3: экранируем текст перед вставкой в HTML балуна.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getMarkerPositions(workshops: WorkshopDTO[]) {
  const groups = new Map<string, WorkshopDTO[]>();

  for (const workshop of workshops) {
    const key = `${workshop.latitude.toFixed(6)},${workshop.longitude.toFixed(6)}`;
    const group = groups.get(key) ?? [];
    group.push(workshop);
    groups.set(key, group);
  }

  const positions = new Map<string, [number, number]>();
  for (const group of groups.values()) {
    group.forEach((workshop, index) => {
      if (group.length === 1) {
        positions.set(workshop.id, [workshop.latitude, workshop.longitude]);
        return;
      }

      // Несколько учебных записей имеют одинаковые координаты: лёгкий
      // круговой сдвиг только для отображения карты не меняет данные в БД.
      const angle = (index / group.length) * Math.PI * 2;
      const radius = 0.00032;
      const latitudeRadians = (workshop.latitude * Math.PI) / 180;
      positions.set(workshop.id, [
        workshop.latitude + radius * Math.cos(angle),
        workshop.longitude +
          (radius * Math.sin(angle)) / Math.cos(latitudeRadians),
      ]);
    });
  }

  return positions;
}

export default function PhotoMap({
  workshops,
  onSelect,
}: PhotoMapProps) {
  const mapElementRef = useRef<HTMLDivElement>(null);

  // ЛР № 3: определяем начальное состояние до запуска эффекта.
  const apiKey = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY;

  const [status, setStatus] = useState<
    "loading" | "ready" | "error"
  >(apiKey ? "loading" : "error");

  const [errorMessage, setErrorMessage] = useState(
    apiKey
      ? ""
      : "Не найден API-ключ Яндекс Карт. Проверь файл .env.local и перезапусти сервер."
  );

  useEffect(() => {
    // ЛР № 3: если ключ отсутствует, ошибка уже отражена
    // в начальном состоянии компонента.
    if (!apiKey) {
      return;
    }

    let cancelled = false;
    let script: HTMLScriptElement | null = null;
    let createdMap: YandexMapInstance | null = null;
    let resizeObserver: ResizeObserver | null = null;
    const markerPositions = getMarkerPositions(workshops);

    // ЛР № 3: создаём карту и добавляем маркеры.
    const initializeMap = () => {
      const ymaps = window.ymaps;

      if (cancelled || !mapElementRef.current || !ymaps) {
        return;
      }

      ymaps.ready(() => {
        const readyApi = window.ymaps;

        if (cancelled || !mapElementRef.current || !readyApi) {
          return;
        }

        try {
          const map = new readyApi.Map(mapElementRef.current, {
            center: [59.9343, 30.3351],
            zoom: 12,
          });

          createdMap = map;

          // ЛР № 4: игнорируем первое уведомление и обновляем карту только
          // при реальном изменении размеров её контейнера.
          if (mapElementRef.current && typeof ResizeObserver !== "undefined") {
            let previousSize: { width: number; height: number } | null = null;

            resizeObserver = new ResizeObserver(([entry]) => {
              if (!entry) return;

              const { width, height } = entry.contentRect;
              const sizeChanged = previousSize !== null &&
                (previousSize.width !== width || previousSize.height !== height);

              if (sizeChanged) {
                map.container.fitToViewport();
              }

              previousSize = { width, height };
            });
            resizeObserver.observe(mapElementRef.current);
          }

          const placemarks = workshops.map((workshop) => {
            const coordinates = markerPositions.get(workshop.id) ??
              [workshop.latitude, workshop.longitude];
            const placemark = new readyApi.Placemark(
              coordinates,
              {
                hintContent: workshop.title,
                balloonContent: `
                  <div>
                    <strong>${escapeHtml(workshop.title)}</strong>
                    <p>${escapeHtml(workshop.category)}</p>
                    <p>${escapeHtml(workshop.address)}</p>
                    <p>Стоимость: ${workshop.price} ₽</p>
                    <p>Длительность: ${escapeHtml(workshop.duration)}</p>
                  </div>
                `,
              },
              {
                preset: "islands#violetIcon",
              }
            );

            // ЛР № 3: открываем общее модальное окно по клику на маркер.
            placemark.events?.add("click", () => {
              onSelect(workshop);
            });

            return placemark;
          });

          // Яндекс Clusterer объединяет соседние маркеры и раскрывает их
          // отдельными метками при увеличении масштаба карты.
          const clusterer = new readyApi.Clusterer({
            preset: "islands#invertedVioletClusterIcons",
            groupByCoordinates: true,
            clusterDisableClickZoom: false,
            gridSize: 64,
          });
          clusterer.add(placemarks);
          map.geoObjects.add(clusterer);

          if (!cancelled) {
            setStatus("ready");
            setErrorMessage("");
          }
        } catch {
          createdMap?.destroy();
          createdMap = null;

          if (!cancelled) {
            setStatus("error");
            setErrorMessage(
              "Не удалось создать карту. Проверь API-ключ и настройки Яндекс Карт."
            );
          }
        }
      });
    };

    // ЛР № 3: обрабатываем ошибку загрузки API.
    const handleScriptError = () => {
      if (cancelled) {
        return;
      }

      setStatus("error");
      setErrorMessage(
        "Не удалось загрузить Яндекс Карты. Проверь интернет-соединение и API-ключ."
      );
    };

    // ЛР № 3: используем уже загруженный API, если он доступен.
    if (window.ymaps) {
      initializeMap();
    } else {
      const existingScript = document.getElementById(
        "yandex-maps-api"
      ) as HTMLScriptElement | null;

      if (existingScript) {
        script = existingScript;

        script.addEventListener("load", initializeMap);
        script.addEventListener("error", handleScriptError);

        if (existingScript.dataset.loaded === "true" && window.ymaps) {
          initializeMap();
        }
      } else {
        script = document.createElement("script");
        script.id = "yandex-maps-api";
        script.src =
          `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`;
        script.async = true;

        script.addEventListener("load", () => {
          script!.dataset.loaded = "true";
          initializeMap();
        });

        script.addEventListener("error", handleScriptError);

        document.head.appendChild(script);
      }
    }

    // ЛР № 3: очищаем обработчики и уничтожаем экземпляр карты.
    return () => {
      cancelled = true;

      script?.removeEventListener("load", initializeMap);
      script?.removeEventListener("error", handleScriptError);

      // ЛР № 4: прекращаем наблюдение до уничтожения карты.
      resizeObserver?.disconnect();
      createdMap?.destroy();
    };
  }, [apiKey, workshops, onSelect]);

  return (
    <section
      className="workshops-map-section"
      aria-label="Карта мастер-классов"
    >
      <h2>Мастер-классы на карте</h2>

      <p>
        Нажми на маркер, чтобы открыть подробную информацию о мастер-классе.
      </p>

      {status === "loading" && (
        <p role="status">Загружаем карту...</p>
      )}

      {status === "error" && (
        <p className="map-error" role="alert">
          {errorMessage}
        </p>
      )}

      <div
        ref={mapElementRef}
        className="workshops-map"
        aria-label="Интерактивная карта мастер-классов"
      />
    </section>
  );
}
