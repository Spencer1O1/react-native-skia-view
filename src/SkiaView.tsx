import { Canvas, Rect, vec, Vector } from "@shopify/react-native-skia";
import { cloneElement, useState } from "react";
import { StyleProp, View, ViewProps, ViewStyle } from "react-native";

type Dimensions = {
  width: number;
  height: number;
};

interface SkiaViewProps {
  backgroundStyle?: StyleProp<ViewStyle>;
  backgroundComponent?: React.ReactElement | null;
}
export const SkiaView = ({
  style,
  backgroundStyle,
  backgroundComponent,
  children,
  ...rest
}: SkiaViewProps & ViewProps) => {
  const [backDims, setBackDims] = useState<Dimensions | null>(null);

  const combinedStyle: StyleProp<ViewStyle> = [{ overflow: "hidden" }, style];
  const combinedBackgroundStyle: StyleProp<ViewStyle> = [
    {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
    },
    backgroundStyle,
  ];

  let normalizedBackgroundComponent;
  if (backgroundComponent && backDims) {
    normalizedBackgroundComponent = normalizeComponent(
      backgroundComponent,
      backDims
    );
  }

  return (
    <View {...rest} style={combinedStyle}>
      <View
        style={combinedBackgroundStyle}
        onLayout={(e) => {
          const width = Math.round(e.nativeEvent.layout.width);
          const height = Math.round(e.nativeEvent.layout.height);
          if (width !== backDims?.width || height !== backDims?.height) {
            console.log(width, height);
            setBackDims({ width, height });
          }
        }}
      >
        {backDims && (
          <Canvas style={{ flex: 1 }}>
            <Rect x={0} y={0} width={backDims.width} height={backDims.height}>
              {normalizedBackgroundComponent}
            </Rect>
          </Canvas>
        )}
      </View>
      {children}
    </View>
  );
};

const normalizeVector = (normalized: Vector, { width, height }: Dimensions) => {
  return vec(normalized.x * width, normalized.y * height);
};

const normalizeComponent = (child: React.ReactElement, d: Dimensions) => {
  const rawProps = child.props ?? {};
  const props: Record<string, any> = { ...rawProps };
  for (const key of Object.keys(props)) {
    const val = props[key];
    if (val && typeof val === "object" && "x" in val && "y" in val) {
      props[key] = normalizeVector(val, d);
    }
  }
  return cloneElement(child, props);
};
