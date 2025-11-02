import { useState } from "react";
import { toast } from "sonner";

export interface Marker {
  position: { x: number; y: number };
  color: string;
  shape: string;
  number: number;
}

export const useMarkers = () => {
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [savedMarkers, setSavedMarkers] = useState<Marker[]>([]);
  const [currentColor, setCurrentColor] = useState("#ef4444");
  const [currentShape, setCurrentShape] = useState("circle");
  const [currentCount, setCurrentCount] = useState(1);

  const handleSaveMarkers = () => {
    setSavedMarkers([...savedMarkers, ...markers]);
    setMarkers([]);
    toast.success("Marcadores salvos com sucesso!");
  };

  const handleResetMarkers = () => {
    if (savedMarkers.length > 0) {
      setMarkers(savedMarkers);
    } else {
      setMarkers([]);
    }
    toast.success("Contagem de marcadores reiniciada!");
  };

  const handleColorChange = (color: string) => {
    setCurrentColor(color);
    setMarkers([]);
    setCurrentCount(1);
    toast.info("Nova contagem iniciada com a nova cor!");
  };

  const handleShapeChange = (shape: string) => {
    setCurrentShape(shape);
    setMarkers([]);
    setCurrentCount(1);
    toast.info("Nova contagem iniciada com o novo formato!");
  };

  const addMarker = (position: { x: number; y: number }) => {
    const newMarker: Marker = {
      position,
      color: currentColor,
      shape: currentShape,
      number: currentCount,
    };
    setMarkers((prev) => [...prev, newMarker]);
    setCurrentCount((prev) => prev + 1);
  };

  const removeLastMarker = () => {
    setMarkers((prev) => {
      if (prev.length === 0) {
        toast.info("Nenhuma marcação para apagar.");
        return prev;
      }
      const next = prev.slice(0, -1);
      setCurrentCount((c) => Math.max(1, c - 1));
      toast.success("Última marcação apagada.");
      return next;
    });
  };

  return {
    markers,
    savedMarkers,
    currentColor,
    currentShape,
    handleSaveMarkers,
    handleResetMarkers,
    handleColorChange,
    handleShapeChange,
    addMarker,
    removeLastMarker,
  };
};