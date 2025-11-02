import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ControlsProps {
  currentColor: string;
  currentShape: string;
  onColorChange: (color: string) => void;
  onShapeChange: (shape: string) => void;
  onGeneratePDF: () => void;
  onCompanyLogoChange: (file: File) => void;
  onClientLogoChange: (file: File) => void;
  onPdfUpload: (file: File) => void;
  companyName: string;
  onCompanyNameChange: (value: string) => void;
  unit: string;
  onUnitChange: (value: string) => void;
  sector: string;
  onSectorChange: (value: string) => void;
  date: string;
  onDateChange: (value: string) => void;
  showGenerateButton?: boolean;
  // Legenda
  showLegend?: boolean;
  onToggleLegend?: (value: boolean) => void;
  legendItems?: Array<{ shape: string; color: string; label: string }>;
  onAddLegendItem?: (item: { shape: string; color: string; label: string }) => void;
  onRemoveLegendItem?: (index: number) => void;
}

const Controls = ({
  currentColor,
  currentShape,
  onColorChange,
  onShapeChange,
  onGeneratePDF,
  onCompanyLogoChange,
  onClientLogoChange,
  onPdfUpload,
  companyName,
  onCompanyNameChange,
  unit,
  onUnitChange,
  sector,
  onSectorChange,
  date,
  onDateChange,
  showGenerateButton,
  showLegend,
  onToggleLegend,
  legendItems,
  onAddLegendItem,
  onRemoveLegendItem,
}: ControlsProps) => {
  const colors = [
    { label: "Vermelho", value: "#ef4444" },
    { label: "Azul", value: "#3b82f6" },
    { label: "Verde", value: "#22c55e" },
    { label: "Amarelo", value: "#eab308" },
  ];

  // Estado local para adicionar itens à legenda
  const [legendShape, setLegendShape] = React.useState("circle");
  const [legendColor, setLegendColor] = React.useState("#ef4444");
  const [legendLabel, setLegendLabel] = React.useState("");

  const shapes = [
    { label: "Círculo", value: "circle" },
    { label: "Quadrado", value: "square" },
    { label: "Triângulo", value: "triangle" },
  ];

  const handleCompanyLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onCompanyLogoChange(file);
    }
  };

  const handleClientLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onClientLogoChange(file);
    }
  };

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onPdfUpload(file);
    }
  };

  return (
    <Card className="p-4 space-y-4 w-64">
      <div className="space-y-2">
        <label className="text-sm font-medium">Logo da Empresa</label>
        <Input
          type="file"
          accept="image/*"
          onChange={handleCompanyLogoChange}
          className="cursor-pointer"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Logo do Cliente</label>
        <Input
          type="file"
          accept="image/*"
          onChange={handleClientLogoChange}
          className="cursor-pointer"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Carregar PDF</label>
        <Input
          type="file"
          accept="application/pdf"
          onChange={handlePdfChange}
          className="cursor-pointer"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Nome da Empresa</label>
        <Input
          type="text"
          value={companyName}
          onChange={(e) => onCompanyNameChange(e.target.value)}
          placeholder="Digite o nome da empresa"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Unidade</label>
        <Input
          type="text"
          value={unit}
          onChange={(e) => onUnitChange(e.target.value)}
          placeholder="Digite a unidade"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Setor</label>
        <Input
          type="text"
          value={sector}
          onChange={(e) => onSectorChange(e.target.value)}
          placeholder="Digite o setor"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Data</label>
        <Input
          type="date"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Cor do Marcador</label>
        <Select value={currentColor} onValueChange={onColorChange}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione uma cor" />
          </SelectTrigger>
          <SelectContent>
            {colors.map((color) => (
              <SelectItem key={color.value} value={color.value}>
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: color.value }}
                  />
                  {color.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Formato do Marcador</label>
        <Select value={currentShape} onValueChange={onShapeChange}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione um formato" />
          </SelectTrigger>
          <SelectContent>
            {shapes.map((shape) => (
              <SelectItem key={shape.value} value={shape.value}>
                {shape.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Legenda do mapa */}
      <div className="space-y-3 border-t pt-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Legenda do mapa</span>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!showLegend}
              onChange={(e) => onToggleLegend?.(e.target.checked)}
            />
            Exibir legenda
          </label>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <label className="text-xs">Formato</label>
            <Select value={legendShape} onValueChange={setLegendShape}>
              <SelectTrigger>
                <SelectValue placeholder="Formato" />
              </SelectTrigger>
              <SelectContent>
                {shapes.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs">Cor</label>
            <Input type="color" value={legendColor} onChange={(e) => setLegendColor(e.target.value)} />
          </div>
          <div className="space-y-1 col-span-3">
            <label className="text-xs">Descrição</label>
            <Input
              type="text"
              value={legendLabel}
              onChange={(e) => setLegendLabel(e.target.value)}
              placeholder="Ex.: Saída de emergência"
            />
          </div>
          <div className="col-span-3">
            <Button
              className="w-full"
              onClick={() => {
                if (!legendLabel.trim()) return;
                onAddLegendItem?.({ shape: legendShape, color: legendColor, label: legendLabel.trim() });
                setLegendLabel("");
              }}
            >
              Adicionar à legenda
            </Button>
          </div>
        </div>
        {legendItems && legendItems.length > 0 && (
          <div className="space-y-2">
            {legendItems.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={`inline-flex items-center justify-center`}
                    style={{
                      width: 16,
                      height: 16,
                      backgroundColor: item.shape === "triangle" ? "transparent" : item.color,
                      borderRadius: item.shape === "circle" ? 999 : 2,
                      borderLeft: item.shape === "triangle" ? `8px solid transparent` : undefined,
                      borderRight: item.shape === "triangle" ? `8px solid transparent` : undefined,
                      borderBottom: item.shape === "triangle" ? `16px solid ${item.color}` : undefined,
                    }}
                  />
                  <span className="text-sm">{item.label}</span>
                </div>
                <Button variant="outline" size="sm" onClick={() => onRemoveLegendItem?.(idx)}>
                  Remover
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showGenerateButton !== false && (
        <Button onClick={onGeneratePDF} className="w-full">
          Gerar PDF
        </Button>
      )}
    </Card>
  );
};

export default Controls;