const fs = require('fs');
const path = require('path');

const icons = [
    "Clock01Icon",
    "Alert02Icon",
    "Sun01Icon",
    "CloudIcon",
    "CloudBigRainIcon",
    "CloudAngledRainZapIcon",
    "SunCloud02Icon",
    "DropletIcon",
    "MapsIcon",
    "Calendar03Icon",
    "UserGroupIcon",
    "MoreHorizontalCircle01Icon",
    "Add01Icon",
    "Wrench01Icon",
    "ArrowUp01Icon",
    "ArrowDown01Icon",
    "ArrowLeft01Icon",
    "ArrowRight01Icon",
    "CancelCircleIcon",
    "Navigation03Icon"
];

const outputFilePath = path.join(__dirname, '../components/HugeIcons.tsx');
const nodeModulesPath = path.join(__dirname, '../node_modules/hugeicons-react-native/dist/esm');

let output = `import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { ViewStyle, StyleProp } from 'react-native';

interface HugeIconProps {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  strokeWidth?: number;
}

const createHugeIcon = (paths: any[]) => {
  return ({ size = 24, color = 'currentColor', style, strokeWidth }: HugeIconProps) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      {paths.map((pathData, index) => {
        const [tagName, props] = pathData;
        if (tagName === 'path') {
          const { key, ...rest } = props;
          const finalStrokeWidth = strokeWidth || rest.strokeWidth;
          return (
            <Path
              key={key || index}
              {...rest}
              stroke={props.stroke === 'currentColor' ? color : props.stroke}
              fill={props.fill === 'currentColor' ? color : props.fill}
              strokeWidth={finalStrokeWidth}
            />
          );
        }
        return null;
      })}
    </Svg>
  );
};

`;

icons.forEach(iconName => {
    const filePath = path.join(nodeModulesPath, `${iconName}.js`);
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        // Extract the array of paths. It looks like: [["path",{...}],["path",{...}]]
        // We can look for the first occurrence of [["path" and extract until the matching closing ]]

        // Regex to find the array. 
        // The content is like: const r=o("Name",{"key":[["path",...]]});
        // We want the array value.

        const match = content.match(/\[\s*\[\s*"path"/);
        if (match) {
            const startIndex = match.index;
            let openBrackets = 0;
            let endIndex = -1;

            for (let i = startIndex; i < content.length; i++) {
                if (content[i] === '[') openBrackets++;
                if (content[i] === ']') openBrackets--;

                if (openBrackets === 0) {
                    endIndex = i + 1;
                    break;
                }
            }

            if (endIndex !== -1) {
                const pathsData = content.substring(startIndex, endIndex);
                // We need to make sure the keys in the object are quoted if they are not, but in the file they seem to be unquoted keys like strokeWidth:"2" or quoted like "d":"..."?
                // In Sun01Icon.js: strokeWidth:"1.5", key:"k0"
                // This is valid JS but not valid JSON. We can just paste it into the TSX file as a JS object.

                output += `export const ${iconName} = createHugeIcon(${pathsData});\n`;
            } else {
                console.error(`Could not find end of array for ${iconName}`);
            }
        } else {
            console.error(`Could not find paths for ${iconName}`);
        }
    } else {
        console.error(`File not found: ${filePath}`);
    }
});

fs.writeFileSync(outputFilePath, output);
console.log(`Generated ${outputFilePath}`);
