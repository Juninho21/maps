interface MapMarkerProps {
  position: { x: number; y: number };
  color: string;
  shape: string;
  number: number;
}

const MapMarker = ({ position, color, shape, number }: MapMarkerProps) => {
  const size = 24;
  
  const getMarkerStyle = () => {
    const baseStyle = {
      position: 'absolute' as const,
      left: position.x - size/2,
      top: position.y - size/2,
      width: size,
      height: size,
      backgroundColor: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontSize: '12px',
      fontWeight: 'bold',
    };

    switch (shape) {
      case "circle":
        return {
          ...baseStyle,
          borderRadius: '50%',
        };
      case "square":
        return baseStyle;
      case "triangle":
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderLeft: `${size/2}px solid transparent`,
          borderRight: `${size/2}px solid transparent`,
          borderBottom: `${size}px solid ${color}`,
          width: 0,
          height: 0,
          display: 'flex',
          alignItems: 'flex-end',
          paddingBottom: '2px',
        };
      default:
        return {
          ...baseStyle,
          borderRadius: '50%',
        };
    }
  };

  return <div style={getMarkerStyle()}>{number}</div>;
};

export default MapMarker;