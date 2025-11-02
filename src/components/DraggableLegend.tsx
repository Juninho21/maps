import React, { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GripVertical, X, Eye, EyeOff } from "lucide-react";

interface Marker {
  position: { x: number; y: number };
  color: string;
  shape: string;
  number?: number;
}

interface LegendItem {
  shape: string;
  color: string;
  label: string;
}

interface DraggableLegendProps {
  markers: Marker[];
  legendItems: LegendItem[];
  isVisible: boolean;
  onToggleVisibility: () => void;
  onClose: () => void;
  position: { x: number; y: number };
  onPositionChange: (pos: { x: number; y: number }) => void;
}

const DraggableLegend: React.FC<DraggableLegendProps> = ({
  markers,
  legendItems,
  isVisible,
  onToggleVisibility,
  onClose,
  position,
  onPositionChange,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);
  const legendRef = useRef<HTMLDivElement>(null);

  // Contar marcadores por tipo (formato + cor)
  const getMarkerCounts = () => {
    const counts: Record<string, number> = {};
    
    markers.forEach(marker => {
      const key = `${marker.shape}-${marker.color}`;
      counts[key] = (counts[key] || 0) + 1;
    });
    
    return counts;
  };

  // Mapear contagens para itens da legenda
  const getLegendWithCounts = () => {
    const counts = getMarkerCounts();
    
    return legendItems.map(item => {
      const key = `${item.shape}-${item.color}`;
      const count = counts[key] || 0;
      return { ...item, count };
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!legendRef.current) return;
    
    const rect = legendRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      onPositionChange({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  const renderMarkerIcon = (shape: string, color: string, size = 16) => {
    const style: React.CSSProperties = {
      width: size,
      height: size,
      display: 'inline-block',
    };

    switch (shape) {
      case 'circle':
        return (
          <div
            style={{
              ...style,
              backgroundColor: color,
              borderRadius: '50%',
            }}
          />
        );
      case 'square':
        return (
          <div
            style={{
              ...style,
              backgroundColor: color,
              borderRadius: '2px',
            }}
          />
        );
      case 'triangle':
        return (
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: `${size/2}px solid transparent`,
              borderRight: `${size/2}px solid transparent`,
              borderBottom: `${size}px solid ${color}`,
              display: 'inline-block',
            }}
          />
        );
      default:
        return (
          <div
            style={{
              ...style,
              backgroundColor: color,
              borderRadius: '50%',
            }}
          />
        );
    }
  };

  if (!isVisible) return null;

  const legendWithCounts = getLegendWithCounts();

  return (
    <div
      ref={legendRef}
      className="fixed z-[70] select-none"
      style={{
        left: position.x,
        top: position.y,
        cursor: isDragging ? 'grabbing' : 'default'
      }}
    >
      <Card className="bg-white/95 backdrop-blur-sm border shadow-lg min-w-[200px] max-w-[300px]">
        {/* Header arrastável */}
        <div
          className="flex items-center justify-between p-2 border-b cursor-grab active:cursor-grabbing bg-gray-50/80"
          onMouseDown={handleMouseDown}
        >
          <div className="flex items-center gap-2">
            <GripVertical className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-semibold">Legenda</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(!isMinimized)}
              className="h-6 w-6 p-0"
            >
              {isMinimized ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-6 w-6 p-0"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Conteúdo da legenda */}
        {!isMinimized && (
          <div className="p-3 space-y-2">
            {legendWithCounts.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-2">
                Nenhum item na legenda
              </p>
            ) : (
              legendWithCounts.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1">
                    {renderMarkerIcon(item.shape, item.color)}
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                      {item.count}
                    </span>
                  </div>
                </div>
              ))
            )}
            
            {legendWithCounts.length > 0 && (
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-gray-600">Total:</span>
                  <span className="text-xs font-mono bg-blue-100 px-2 py-1 rounded">
                    {legendWithCounts.reduce((sum, item) => sum + item.count, 0)}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default DraggableLegend;