import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import Controls from "@/components/Controls";
import MapContainer from "@/components/MapContainer";
import DraggableLegend from "@/components/DraggableLegend";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { Menu } from "lucide-react";
import { Plus, Minus, Undo2 } from "lucide-react";
import { useMarkers } from "@/hooks/useMarkers";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import * as pdfjsLib from "pdfjs-dist/build/pdf";

const Index = () => {
  const {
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
  } = useMarkers();

  const [mapImage, setMapImage] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const [clientLogo, setClientLogo] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [unit, setUnit] = useState("");
  const [sector, setSector] = useState("");
  const [date, setDate] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showLegend, setShowLegend] = useState(false);
  const [legendItems, setLegendItems] = useState<Array<{ shape: string; color: string; label: string }>>([]);
  const [showDraggableLegend, setShowDraggableLegend] = useState(false);
  const [legendPosition, setLegendPosition] = useState<{ x: number; y: number }>({ x: 20, y: 100 });
  const lastZoomRef = useRef(1);

  // Restaurar estado da legenda do localStorage
  useEffect(() => {
    try {
      const storedVisible = localStorage.getItem("legendVisible");
      const storedPos = localStorage.getItem("legendPosition");
      const storedItems = localStorage.getItem("legendItems");
      if (storedVisible !== null) setShowDraggableLegend(storedVisible === "true");
      if (storedPos) {
        const pos = JSON.parse(storedPos);
        if (pos && typeof pos.x === "number" && typeof pos.y === "number") {
          setLegendPosition(pos);
        }
      }
      if (storedItems) {
        const items = JSON.parse(storedItems);
        if (Array.isArray(items)) setLegendItems(items);
      }
    } catch (e) {
      // ignore parse errors
    }
  }, []);

  // Persistir estado da legenda no localStorage
  useEffect(() => {
    try {
      localStorage.setItem("legendVisible", String(showDraggableLegend));
    } catch {}
  }, [showDraggableLegend]);

  useEffect(() => {
    try {
      localStorage.setItem("legendPosition", JSON.stringify(legendPosition));
    } catch {}
  }, [legendPosition]);

  // Ajusta posição da legenda quando o zoom muda (ancorada ao centro do container)
  useEffect(() => {
    const prevZoom = lastZoomRef.current;
    const ratio = zoomLevel / prevZoom;
    if (ratio !== 1) {
      const container = document.getElementById("map-container");
      if (container) {
        const rect = container.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        setLegendPosition((prev) => ({
          x: centerX + (prev.x - centerX) * ratio,
          y: centerY + (prev.y - centerY) * ratio,
        }));
      }
      lastZoomRef.current = zoomLevel;
    }
  }, [zoomLevel]);

  useEffect(() => {
    try {
      localStorage.setItem("legendItems", JSON.stringify(legendItems));
    } catch {}
  }, [legendItems]);

  const handleMapUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type === "application/pdf") {
      try {
        // Configura um Worker de módulo local com a mesma versão da API
        const workerUrl = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url);
        const worker = new Worker(workerUrl, { type: "module" });
        // @ts-ignore
        pdfjsLib.GlobalWorkerOptions.workerPort = worker;

        const objectUrl = URL.createObjectURL(file);
        const loadingTask = pdfjsLib.getDocument(objectUrl);
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: context as CanvasRenderingContext2D, viewport }).promise;
        const imgData = canvas.toDataURL("image/png");
        setMapImage(imgData);
        // Preserva o PDF original para edição posterior
        setPdfUrl(objectUrl);
        toast.success("Mapa PDF carregado com sucesso!");
      } catch (err) {
        console.error("Erro ao processar PDF como mapa:", err);
        toast.error("Não foi possível renderizar o PDF. Tente outro arquivo.");
      }
      return;
    }

    if (file.type.startsWith("image/")) {
      const validImageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
      if (!validImageTypes.includes(file.type)) {
        toast.error("Por favor, selecione uma imagem (JPEG, PNG, GIF ou WEBP)");
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        setMapImage(e.target?.result as string);
        toast.success("Mapa carregado com sucesso!");
      };
      reader.readAsDataURL(file);
      return;
    }

    toast.error("Tipo de arquivo não suportado. Use imagem ou PDF.");
  };

  const handleCompanyLogoChange = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setCompanyLogo(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleClientLogoChange = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setClientLogo(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAddLegendItem = (item: { shape: string; color: string; label: string }) => {
    setLegendItems((prev) => [...prev, item]);
    // Automaticamente mostrar a legenda arrastável quando adicionar item
    if (!showDraggableLegend) {
      setShowDraggableLegend(true);
    }
  };

  const handleRemoveLegendItem = (index: number) => {
    setLegendItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePdfUpload = (file: File) => {
    if (file.type !== "application/pdf") {
      toast.error("Por favor, selecione um arquivo PDF válido");
      return;
    }
    const url = URL.createObjectURL(file);
    setPdfUrl(url);
    toast.success("PDF carregado com sucesso!");
  };

  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / zoomLevel;
    const y = (event.clientY - rect.top) / zoomLevel;
    addMarker({ x, y });
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.2, 6));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.2, 0.5));
  };

  const generatePDF = async () => {
    const mapElement = document.getElementById("map-container");
    if (!mapElement) return;

    const getImageFormat = (dataUri?: string) => {
      if (!dataUri) return "PNG" as const;
      return dataUri.startsWith("data:image/jpeg") || dataUri.startsWith("data:image/jpg")
        ? ("JPEG" as const)
        : ("PNG" as const);
    };

    const hexToRgbNormalized = (hex: string) => {
      let h = hex.replace('#', '');
      if (h.length === 3) {
        h = h.split('').map((c) => c + c).join('');
      }
      const r = parseInt(h.substring(0, 2), 16) / 255;
      const g = parseInt(h.substring(2, 4), 16) / 255;
      const b = parseInt(h.substring(4, 6), 16) / 255;
      return rgb(r, g, b);
    };

    try {
      if (pdfUrl) {
        // PDF original: desenha marcadores vetoriais na página mantendo alta resolução
        const existingPdfBytes = await (await fetch(pdfUrl)).arrayBuffer();
        const pdfDoc = await PDFDocument.load(existingPdfBytes);
        const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const [page] = pdfDoc.getPages();
        const { width: pageW, height: pageH } = page.getSize();

        // Área exibida (CSS background-size: contain) para mapear coords do DOM para PDF
        const rect = mapElement.getBoundingClientRect();
        const containerW = rect.width;
        const containerH = rect.height;

        // Usa proporção da página do PDF
        const aspect = pageW / pageH;
        let displayedW = containerW;
        let displayedH = displayedW / aspect;
        if (displayedH > containerH) {
          displayedH = containerH;
          displayedW = displayedH * aspect;
        }
        const offsetX = (containerW - displayedW) / 2;
        const offsetY = (containerH - displayedH) / 2;

        const allMarkers = [...savedMarkers, ...markers];
        const markerSize = Math.max(8, Math.min(pageW, pageH) * 0.015); // tamanho relativo

        allMarkers.forEach((m) => {
          // Normaliza posição dentro da imagem exibida
          const xNorm = (m.position.x - offsetX) / displayedW;
          const yNorm = (m.position.y - offsetY) / displayedH;
          if (xNorm < 0 || xNorm > 1 || yNorm < 0 || yNorm > 1) {
            return; // fora da área do mapa
          }

          const xPt = xNorm * pageW;
          const yPt = pageH - yNorm * pageH; // converter top-left -> bottom-left
          const color = hexToRgbNormalized(m.color);

          switch (m.shape) {
            case "circle":
              page.drawEllipse({ x: xPt, y: yPt, xScale: markerSize / 2, yScale: markerSize / 2, color });
              break;
            case "square":
              page.drawRectangle({ x: xPt - markerSize / 2, y: yPt - markerSize / 2, width: markerSize, height: markerSize, color });
              break;
            case "triangle": {
              const half = markerSize / 2;
              const p1 = `${xPt} ${yPt - half}`;
              const p2 = `${xPt - half} ${yPt + half}`;
              const p3 = `${xPt + half} ${yPt + half}`;
              const path = `M ${p1} L ${p2} L ${p3} Z`;
              page.drawSvgPath(path, { color });
              break;
            }
            default:
              page.drawEllipse({ x: xPt, y: yPt, xScale: markerSize / 2, yScale: markerSize / 2, color });
          }

          // Número do marcador (centralizado)
          const label = String(m.number ?? "");
          const textSize = Math.max(8, markerSize * 0.5);
          const textWidth = helvetica.widthOfTextAtSize(label, textSize);
          const textHeight = textSize;
          page.drawText(label, {
            x: xPt - textWidth / 2,
            y: yPt - textHeight / 3,
            size: textSize,
            font: helvetica,
            color: rgb(1, 1, 1),
          });
        });

        // Logos (opcional)
        if (companyLogo) {
          const format = getImageFormat(companyLogo);
          const logoImg = format === "PNG"
            ? await pdfDoc.embedPng(companyLogo)
            : await pdfDoc.embedJpg(companyLogo);
          page.drawImage(logoImg, { x: 10, y: pageH - 60, width: 50, height: 50 });
        }
        if (clientLogo) {
          const format = getImageFormat(clientLogo);
          const logoImg = format === "PNG"
            ? await pdfDoc.embedPng(clientLogo)
            : await pdfDoc.embedJpg(clientLogo);
          page.drawImage(logoImg, { x: pageW - 60, y: pageH - 60, width: 50, height: 50 });
        }

        // Legenda arrastável desenhada como caixa no PDF na posição atual
        if (showDraggableLegend && legendItems.length > 0) {
          // Contar marcadores por tipo (shape + color)
          const markerCounts = new Map<string, number>();
          const allMarkers = [...savedMarkers, ...markers];
          allMarkers.forEach((marker) => {
            const key = `${marker.shape}-${marker.color}`;
            markerCounts.set(key, (markerCounts.get(key) || 0) + 1);
          });

          // Posição do container na viewport e da legenda
          const containerRect = rect; // já definido acima
          // posição da legenda na viewport (px) => normalizada dentro da área exibida
          // Ajusta pelo pan e zoom atuais, para que corresponda exatamente ao local visual
          const legendPosXInContainer = legendPosition.x - containerRect.left;
          const legendPosYInContainer = legendPosition.y - containerRect.top;
          const xNormLegend = (legendPosXInContainer - offsetX - pan.x) / (displayedW * zoomLevel);
          const yNormLegend = (legendPosYInContainer - offsetY - pan.y) / (displayedH * zoomLevel);

          // Se fora da área exibida, não desenhar
          if (xNormLegend >= 0 && xNormLegend <= 1 && yNormLegend >= 0 && yNormLegend <= 1) {
            const titleSize = 12;
            const itemSize = Math.max(8, Math.min(pageW, pageH) * 0.012);
            const padding = 8;
            const lineGap = 8;
            const itemsCount = legendItems.length;
            const headerHeight = 24;
            const totalLineHeight = 20;
            const contentHeight = itemsCount > 0 ? itemsCount * (itemSize + lineGap) : 24;

            // Medidas dinâmicas para largura
            const contentPaddingLeft = padding + 14; // deslocamento interno à esquerda
            const itemSpacing = 8; // espaço entre ícone e texto
            const labelSizeEstimate = 12;
            const titleText = "Legenda";
            const titleWidth = helvetica.widthOfTextAtSize(titleText, titleSize);

            // Calcula largura máxima dos textos dos itens (estimando com ": 00")
            let maxItemTextWidth = 0;
            legendItems.forEach((item) => {
              const labelWidth = helvetica.widthOfTextAtSize(item.label || "", labelSizeEstimate);
              const suffixWidth = helvetica.widthOfTextAtSize(": 00", labelSizeEstimate);
              const totalLabelWidth = labelWidth + suffixWidth;
              if (totalLabelWidth > maxItemTextWidth) maxItemTextWidth = totalLabelWidth;
            });

            // Considera o texto do total (usa quantidade real)
            const totalMarkers = allMarkers.length;
            const totalText = `Total: ${totalMarkers}`;
            const totalWidth = helvetica.widthOfTextAtSize(totalText, labelSizeEstimate);

            // Largura necessária baseada nos maiores conteúdos
            const requiredWidth = Math.max(
              titleWidth + padding * 2,
              contentPaddingLeft + itemSize + itemSpacing + maxItemTextWidth + padding,
              padding + totalWidth + padding
            );

            const minWidth = 160;
            const maxWidth = Math.min(pageW * 0.5, 420);
            const legendWidth = Math.max(minWidth, Math.min(maxWidth, requiredWidth));

            const legendHeight = padding + headerHeight + contentHeight + padding + totalLineHeight;

            // Converter para coordenadas em pontos (PDF é bottom-left)
            const xPtLegend = xNormLegend * pageW;
            const yTopPt = pageH - yNormLegend * pageH;
            const yPtLegend = yTopPt - legendHeight; // top-left -> bottom-left

            // Caixa da legenda (fundo e borda)
            page.drawRectangle({
              x: xPtLegend,
              y: yPtLegend,
              width: legendWidth,
              height: legendHeight,
              color: rgb(1, 1, 1),
              borderColor: rgb(0.8, 0.8, 0.8),
              borderWidth: 1,
            });

            // Header "Legenda" centralizado
            page.drawText(titleText, {
              x: xPtLegend + (legendWidth - titleWidth) / 2,
              y: yPtLegend + legendHeight - padding - (titleSize + 4),
              size: titleSize,
              font: helvetica,
            });

            // Itens com contagem (alinhados na mesma linha: ícone + texto)
            let rowCenterY = yPtLegend + legendHeight - padding - headerHeight - (itemSize / 2);
            legendItems.forEach((item) => {
              const key = `${item.shape}-${item.color}`;
              const count = markerCounts.get(key) || 0;
              const color = hexToRgbNormalized(item.color);

              // ícone
              const iconX = xPtLegend + contentPaddingLeft;
              const iconY = rowCenterY; // centro vertical da linha
              switch (item.shape) {
                case "circle":
                  page.drawEllipse({ x: iconX, y: iconY, xScale: itemSize / 2, yScale: itemSize / 2, color });
                  break;
                case "square":
                  page.drawRectangle({ x: iconX - itemSize / 2, y: iconY - itemSize / 2, width: itemSize, height: itemSize, color });
                  break;
                case "triangle": {
                  const half = itemSize / 2;
                  const p1 = `${iconX} ${iconY + half}`;
                  const p2 = `${iconX - half} ${iconY - half}`;
                  const p3 = `${iconX + half} ${iconY - half}`;
                  const path = `M ${p1} L ${p2} L ${p3} Z`;
                  page.drawSvgPath(path, { color });
                  break;
                }
                default:
                  page.drawEllipse({ x: iconX, y: iconY, xScale: itemSize / 2, yScale: itemSize / 2, color });
              }

              // label e contagem
              const labelText = `${item.label}: ${count}`;
              const labelSize = 12;
              page.drawText(labelText, {
                x: xPtLegend + contentPaddingLeft + itemSize + 8,
                y: rowCenterY - labelSize / 3, // centraliza com o ícone
                size: labelSize,
                font: helvetica,
              });

              rowCenterY -= itemSize + lineGap;
            });

            // Total no canto inferior direito
            const totalSize = 12;
            page.drawText(totalText, {
              x: xPtLegend + legendWidth - padding - totalWidth,
              y: yPtLegend + padding,
              size: totalSize,
              font: helvetica,
              color: rgb(0.3, 0.3, 0.3),
            });
          }
        }

        // Informações básicas
        const infoSize = 12;
        page.drawText(`Empresa: ${companyName}`, { x: 10, y: 50, size: infoSize, font: helvetica });
        page.drawText(`Unidade: ${unit}`, { x: 10, y: 35, size: infoSize, font: helvetica });
        page.drawText(`Setor: ${sector}`, { x: 10, y: 20, size: infoSize, font: helvetica });
        page.drawText(`Data: ${date}`, { x: 10, y: 5, size: infoSize, font: helvetica });

        const outBytes = await pdfDoc.save();
        const blob = new Blob([outBytes], { type: "application/pdf" });
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = "mapa-com-marcadores.pdf";
        link.click();
        URL.revokeObjectURL(blobUrl);
        toast.success("Marcações vetoriais aplicadas ao PDF original!");
      } else {
        // Caso o mapa seja imagem: gerar PDF em alta resolução
        const canvas = await html2canvas(mapElement, { scale: 3, useCORS: true });
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF({
          orientation: "landscape",
          unit: "px",
          format: [canvas.width, canvas.height],
        });

        const companyFormat = getImageFormat(companyLogo ?? undefined);
        const clientFormat = getImageFormat(clientLogo ?? undefined);

        if (companyLogo) {
          pdf.addImage(companyLogo, companyFormat, 10, 10, 50, 50);
        }
        if (clientLogo) {
          pdf.addImage(clientLogo, clientFormat, canvas.width - 60, 10, 50, 50);
        }

        pdf.setFontSize(12);
        pdf.text(`Empresa: ${companyName}`, 10, canvas.height - 60);
        pdf.text(`Unidade: ${unit}`, 10, canvas.height - 45);
        pdf.text(`Setor: ${sector}`, 10, canvas.height - 30);
        pdf.text(`Data: ${date}`, 10, canvas.height - 15);

        pdf.addImage(imgData, "PNG", 0, 70, canvas.width, canvas.height - 140);

        pdf.save("mapa-com-marcadores.pdf");
        toast.success("PDF em alta resolução gerado com sucesso!");
      }
    } catch (error) {
      toast.error("Erro ao gerar/atualizar PDF");
      console.error("Erro ao gerar/atualizar PDF:", error);
    }
  };

  return (
    <div className="flex h-screen">
      <div className="flex-1 relative" id="map-container">
        <MapContainer
          mapImage={mapImage}
          markers={[...savedMarkers, ...markers]} // Combinando marcadores salvos e ativos
          zoomLevel={zoomLevel}
          onMapClick={handleMapClick}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onMapUpload={handleMapUpload}
          onPanChange={(next) => {
            setPan((prev) => {
              const dx = next.x - prev.x;
              const dy = next.y - prev.y;
              // Move a legenda junto com o pan do mapa
              setLegendPosition((lp) => ({ x: lp.x + dx, y: lp.y + dy }));
              return next;
            });
          }}
          onDeleteLastMarker={removeLastMarker}
        />
        
        {/* Legenda arrastável com contagem automática */}
        {showDraggableLegend && (
          <DraggableLegend
            markers={[...savedMarkers, ...markers]}
            legendItems={legendItems}
            isVisible={showDraggableLegend}
            onToggleVisibility={() => setShowDraggableLegend((v) => !v)}
            onClose={() => setShowDraggableLegend(false)}
            position={legendPosition}
            onPositionChange={setLegendPosition}
          />
        )}
        
        {showLegend && legendItems.length > 0 && (
          <div className="absolute top-4 right-4 z-[55] bg-white/90 backdrop-blur-sm border shadow rounded p-2 min-w-[220px]">
            <div className="text-sm font-semibold mb-2">Legenda</div>
            <div className="space-y-2">
              {legendItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div
                    className="inline-flex"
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
              ))}
            </div>
          </div>
        )}
        {/* Input oculto para carregar novo mapa via botão no rodapé */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,application/pdf"
          onChange={handleMapUpload}
          className="hidden"
        />
        {/* Barra de ações fixa sempre visível no rodapé (lado do botão de menu) */}
        <div className="fixed bottom-4 left-4 z-[60] flex items-center gap-2">
          <Button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
          >
            <Menu className="w-4 h-4 mr-2" />
            {menuOpen ? "Ocultar Menu" : "Mostrar Menu"}
          </Button>
          <Button
            onClick={handleResetMarkers}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
          >
            Zerar Contagem
          </Button>
          <Button
            onClick={handleSaveMarkers}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
          >
            <Save className="w-4 h-4 mr-2" />
            Salvar
          </Button>
          <Button
            onClick={generatePDF}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
          >
            Gerar PDF
          </Button>
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
          >
            Carregar Mapa
          </Button>
          <Button
            size="icon"
            onClick={handleZoomIn}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
            aria-label="Aumentar zoom"
          >
            <Plus className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            onClick={handleZoomOut}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
            aria-label="Reduzir zoom"
          >
            <Minus className="w-4 h-4" />
          </Button>
          <Button
            onClick={removeLastMarker}
            className="bg-red-600 hover:bg-red-700 text-white shadow-lg"
            aria-label="Apagar última marcação"
          >
            <Undo2 className="w-4 h-4 mr-2" />
            Apagar última
          </Button>
        </div>

        {/* Aba flutuante sempre visível no rodapé (canto inferior esquerdo, estilo menu Iniciar) */}
        {menuOpen && (
          <div className="fixed bottom-20 left-4 z-50">
            <div className="bg-white/95 backdrop-blur-sm border shadow-lg rounded-xl p-4 w-[90vw] max-w-md max-h-[60vh] overflow-y-auto">
              <div className="space-y-4">
                {pdfUrl && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full">Visualizar PDF</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl">
                      <DialogHeader>
                        <DialogTitle>Visualização do PDF</DialogTitle>
                      </DialogHeader>
                      <div className="w-full h-[70vh]">
                        <iframe src={pdfUrl} className="w-full h-full" title="PDF" />
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
                <Controls
                  currentColor={currentColor}
                  currentShape={currentShape}
                  onColorChange={handleColorChange}
                  onShapeChange={handleShapeChange}
                  onGeneratePDF={generatePDF}
                  onCompanyLogoChange={handleCompanyLogoChange}
                  onClientLogoChange={handleClientLogoChange}
                  onPdfUpload={handlePdfUpload}
                  companyName={companyName}
                  onCompanyNameChange={setCompanyName}
                  unit={unit}
                  onUnitChange={setUnit}
                  sector={sector}
                  onSectorChange={setSector}
                  date={date}
                  onDateChange={setDate}
                  showGenerateButton={false}
                  showLegend={showLegend}
                  onToggleLegend={setShowLegend}
                  legendItems={legendItems}
                  onAddLegendItem={handleAddLegendItem}
                  onRemoveLegendItem={handleRemoveLegendItem}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;