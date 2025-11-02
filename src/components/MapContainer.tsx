import React, { useRef, useState } from "react";
import MapMarker from "./MapMarker";
import { Button } from "./ui/button";
import { Plus, Minus } from "lucide-react";

interface MapContainerProps {
  mapImage: string | null;
  markers: Array<{
    position: { x: number; y: number };
    color: string;
    shape: string;
  }>;
  zoomLevel: number;
  onMapClick: (event: React.MouseEvent<HTMLDivElement>) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onMapUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onPanChange?: (pan: { x: number; y: number }) => void;
  onDeleteLastMarker?: () => void;
}

const MapContainer = ({
  mapImage,
  markers,
  zoomLevel,
  onMapClick,
  onZoomIn,
  onZoomOut,
  onMapUpload,
  onPanChange,
  onDeleteLastMarker,
}: MapContainerProps) => {
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const dragMovedRef = useRef(false);

  if (!mapImage) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100">
        <label className="cursor-pointer bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90">
          Carregar Mapa (Imagem ou PDF)
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={onMapUpload}
            className="hidden"
          />
        </label>
      </div>
    );
  }

  return (
    <div className="relative h-screen">
      <div
        className="w-full h-full relative cursor-crosshair"
        onClick={(e) => {
          // Se houve arraste, não adicionar marcador neste clique
          if (dragMovedRef.current) {
            dragMovedRef.current = false;
            return;
          }
          if (!isDraggingRef.current) {
            onMapClick(e);
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          onDeleteLastMarker?.();
        }}
        onMouseDown={(e) => {
          if (e.button !== 0) return;
          isDraggingRef.current = true;
          lastPosRef.current = { x: e.clientX, y: e.clientY };
          dragMovedRef.current = false;
        }}
        onMouseMove={(e) => {
          if (!isDraggingRef.current || !lastPosRef.current) return;
          const dx = e.clientX - lastPosRef.current.x;
          const dy = e.clientY - lastPosRef.current.y;
          setPan((prev) => {
            const next = { x: prev.x + dx, y: prev.y + dy };
            onPanChange?.(next);
            return next;
          });
          lastPosRef.current = { x: e.clientX, y: e.clientY };
          // Marca que houve movimento durante o arraste
          if (dx !== 0 || dy !== 0) {
            dragMovedRef.current = true;
          }
        }}
        onMouseUp={() => {
          isDraggingRef.current = false;
          lastPosRef.current = null;
        }}
        onMouseLeave={() => {
          isDraggingRef.current = false;
          lastPosRef.current = null;
        }}
        onWheel={(e) => {
          e.preventDefault();
          if (e.deltaY < 0) {
            onZoomIn();
          } else {
            onZoomOut();
          }
        }}
        style={{
          backgroundImage: `url(${mapImage})`,
          backgroundSize: "contain",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`,
          transformOrigin: "center",
          transition: "transform 0.05s linear",
        }}
      >
        {markers.map((marker, index) => (
          <MapMarker
            key={index}
            position={marker.position}
            color={marker.color}
            shape={marker.shape}
            number={index + 1}
          />
        ))}
      </div>
    </div>
  );
};

export default MapContainer;