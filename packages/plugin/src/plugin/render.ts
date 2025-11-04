// import { ReactElement } from 'react';

// import { PlatformBridge } from './types';
// import { BOOLEAN_OP_FACTORIES, FACTORIES, SKIP_AUTO_PROPS, SKIP_GROUP_PROPS, SKIP_IN_INSTANCE_PROPS, mainNodeId } from './common';
import { SerializedPageNode } from './data/json-types';
import {
  baseNodeMixin,
  blendMixin,
  constraintsMixin,
  exportMixin,
  geometryMixin,
  layoutMixin,
  pageMixin,
  sceneNodeMixin,
  autoLayoutMixin,
} from '@elemental-figma/object-bridge/lib/mixins';
import rendererFactories from '@elemental-figma/object-bridge/lib/renderers';
import { propsAssign, isValidSize } from '@elemental-figma/object-bridge/lib/utils';
import { DEFAULT_FONT } from '@elemental-figma/object-bridge/lib/utils/constants';



type SerializedDocumentNode = {
  id: string,
  type: 'DOCUMENT',
  name: string,
  isAsset: boolean,
  detachedInfo: any,
  documentColorProfile: string,
  children: SerializedPageNode[],
  [key: string]: any, // FIXME:
}
type SerializedInstanceNode = {
  id: string,
  type: 'INSTANCE',
  name: string,
  // isAsset: boolean,
  // detachedInfo: any,
  // documentColorProfile: string,
  children: SerializedNode,
  [key: string]: any, // FIXME:
}
type SerializedGroupNode = {
  id: string,
  type: 'GROUP',
  [key: string]: any,
};
type SerializedBooleanOperation = {
  id: string,
  type: 'BOOLEAN_OPERATION',
  [key: string]: any,
};

type SerializedNode = SerializedDocumentNode | SerializedInstanceNode | SerializedGroupNode | SerializedBooleanOperation;

// function setProperties(node: SceneNode, obj: SerializedNode, isInInstance = false) {
//   let props = Object
//     .entries<PropertyDescriptor>(Object.getOwnPropertyDescriptors(node['__proto__']))
//     .filter(([name]) => !SKIP_AUTO_PROPS.has(name))
//     .sort(sortPropsForSet);
//   if (isInInstance) {
//     props = props.filter(([name]) => !SKIP_IN_INSTANCE_PROPS.has(name));
//   }
//   if (obj.type === 'GROUP' || obj.type === 'BOOLEAN_OPERATION') {
//     props = props.filter(([name]) => !SKIP_GROUP_PROPS.has(name));
//   }
//   for (const [name, prop] of props) {
//     if (name in obj && prop.set) {
//       // special case to avoid warnings around layoutAlign=CENTER being deprecated
//       if (name === 'layoutAlign' && obj[name] === 'CENTER') {
//         continue;
//       }

//       // set the property on the node
//       prop.set.call(node, obj[name]);
//     }
//   }

//   if ('resizeWithoutConstraints' in node && obj.width && obj.height) {
//     node.resizeWithoutConstraints(obj.width, obj.height);
//   }
// }

// async function deserializeChildren(obj: SerializedNode) {
//   return (await Promise.all((obj.children || []).map(c => deserializeInner(c)))).filter(n => !!n);
// }

// async function deserializeInstanceOverrides(
//   obj: SerializedNode,
//   overrideNode: SceneNode,
//   isRoot: boolean = false
// ): Promise<void> {
//   setProperties(overrideNode, obj, isRoot);
//   if ('children' in overrideNode) {
//     for (const child of obj.children || []) {
//       let childNode = overrideNode.findChild(n => mainNodeId(n.id) === child.id);
//       if (childNode) {
//         await deserializeInstanceOverrides(child, childNode, true);
//       }
//     }
//   }
// }

// async function deserializeInner(
//   obj: SerializedNode, // @ts-ignore
//   parent?: SceneNode
// ): Promise<SceneNode | null> {
//   const { type } = obj;
//   const factory = FACTORIES[type];

//   if (factory) {
//     // most common node types
//     const node: SceneNode = factory();
//     setProperties(node, obj);
//     if ('children' in node) {
//       for (let c of await deserializeChildren(obj)) {
//         node.appendChild(c);
//       }
//     }
//     return node;

//   } else if (type === 'GROUP' || type === 'BOOLEAN_OPERATION') {
//     // special handling for groups + booleans, which is currently very clumsy, inaccurate, and
//     // slow
//     const factory = (type === 'BOOLEAN_OPERATION')
//       ? BOOLEAN_OP_FACTORIES[obj.booleanOperation]
//       : figma.group;

//     // the following approach produces more accurate results but 10x slower for some reason... here,
//     // we start the group off with a throwaway node, and then append its actual children one by one,
//     // and later remove the throwaway node.

//     // let r = figma.createRectangle();
//     // const node: GroupNode = factory([r], figma.currentPage);
//     // for (let c of deserializedChildren) {
//     //   node.appendChild(c);
//     // }
//     // r.remove();

//     const node: GroupNode = factory(await deserializeChildren(obj), figma.currentPage);
//     setProperties(node, obj);
//     return node;

//   } else if (type === 'INSTANCE') {
//     // deserialize an instance node
//     let mainComponent: ComponentNode;
//     try {
//       mainComponent = await figma.importComponentByKeyAsync(obj._componentKey);
//     } catch (e) {
//       console.warn(`Couldn't instantiate an instance of ${obj._componentKey}`);
//       return null;
//     }

//     const node: InstanceNode = mainComponent.createInstance();
//     deserializeInstanceOverrides(obj, node, false);
//     return node;

//   } else {
//     console.warn(`Couldn't instantiate a node of type ${type}`);
//     return null;
//   }
// }

// export async function deserializeNode(obj: SerializedNode): Promise<SceneNode | null> {
//   // Load all referenced fonts and import all referenced components in parallel
//   await Promise.all([
//     // ...[...gatherFonts(obj)]
//     []
//       .map(f => JSON.parse(f))
//       .map(font => figma.loadFontAsync(font)),
//     // ...[...gatherComponentKeys(obj)]
//       // .map(key => figma.importComponentByKeyAsync(key).catch(() => { })),
//   ]);

//   // Actually deserialize
//   return await deserializeInner(obj);
// }

// const PRIORITIZE_PROPERTIES = new Set([
//   'fontName' // set font before anything else to avoid layout issues
// ]);

// function sortPropsForSet(a: [string, PropertyDescriptor], b: [string, PropertyDescriptor]): number {
//   if (PRIORITIZE_PROPERTIES.has(a[0])) return -1;
//   if (PRIORITIZE_PROPERTIES.has(b[0])) return 1;
//   return a[0].localeCompare(b[0]);
// }

// function addNewGuide(page: PageNode, guide: Guide) {
//   // .concat() creates a new array
//   page.guides = page.guides.concat(guide)
// }

// interface BaseFrameMixin
//   extends BaseNodeMixin,
//     SceneNodeMixin,
//     ChildrenMixin,
//     ContainerMixin,
//     DeprecatedBackgroundMixin,
//     GeometryMixin,
//     CornerMixin,
//     RectangleCornerMixin,
//     BlendMixin,
//     ConstraintMixin,
//     LayoutMixin,
//     ExportMixin,
//     IndividualStrokesMixin,
//     AutoLayoutMixin,
//     DevStatusMixin {
//   readonly detachedInfo: DetachedInfo | null
//   layoutGrids: ReadonlyArray<LayoutGrid>
//   gridStyleId: string
//   clipsContent: boolean
//   guides: ReadonlyArray<Guide>
//   inferredAutoLayout: InferredAutoLayoutResult | null
// }
/**
 * @description 深度遍历 JSON 节点并挂载到父节点。
 * @param node JSON 描述的子节点
 * @param parentNode 目标父节点
 */
const patchedTextPropsAssign = propsAssign(
  [
    'characters',
    'textAlignHorizontal',
    'textAlignVertical',
    'paragraphIndent',
    'paragraphSpacing',
    'autoRename',
    'fontSize',
    'textCase',
    'textDecoration',
    'letterSpacing',
    'lineHeight',
    'hyperlink',
  ],
  {
    characters: '',
    textAlignHorizontal: 'LEFT',
    textAlignVertical: 'TOP',
    paragraphIndent: 0,
    paragraphSpacing: 0,
    autoRename: false,
    fontSize: 12,
    textCase: 'ORIGINAL',
    textDecoration: 'NONE',
    letterSpacing: { value: 0, unit: 'PIXELS' },
    lineHeight: { unit: 'AUTO' },
    hyperlink: null,
  }
);

// Custom async geometry mixin to handle style IDs asynchronously
const asyncGeometryMixin = async (node: any, props: any) => {
  // 针对样式 ID 采用异步设置；仅在节点支持相关 API 时才尝试调用
  if (props.fillStyleId !== undefined && typeof node.setFillStyleIdAsync === 'function') {
    await node.setFillStyleIdAsync(props.fillStyleId);
  }
  if (props.strokeStyleId !== undefined && typeof node.setStrokeStyleIdAsync === 'function') {
    await node.setStrokeStyleIdAsync(props.strokeStyleId);
  }
  if (props.effectStyleId !== undefined && typeof node.setEffectStyleIdAsync === 'function') {
    await node.setEffectStyleIdAsync(props.effectStyleId);
  }
  if (props.backgroundStyleId !== undefined && typeof node.setBackgroundStyleIdAsync === 'function') {
    await node.setBackgroundStyleIdAsync(props.backgroundStyleId);
  }

  // 仅对支持 GeometryMixin 的节点应用几何属性（例如 TEXT/RECTANGLE/ELLIPSE/VECTOR/FRAME/COMPONENT）
  if (node && node.type !== 'GROUP') {
    const geometryProps = { ...props };
    delete geometryProps.fillStyleId;
    delete geometryProps.strokeStyleId;
    delete geometryProps.effectStyleId;
    delete geometryProps.backgroundStyleId;
    try {
      geometryMixin(node)(geometryProps);
    } catch (e) {
      console.warn(`geometryMixin skipped for ${node.type || 'unknown'}:`, e);
    }
  }
};

/**
 * Convert gradientHandlePositions to gradientTransform matrix
 * @param positions Array of 3 positions [start, end, perpendicular]
 * @returns 2x3 transformation matrix [[a, b, c], [d, e, f]]
 */
const convertGradientHandlePositionsToTransform = (positions: Array<{x: number, y: number}>): [[number, number, number], [number, number, number]] => {
  if (!positions || positions.length !== 3) {
    throw new Error('gradientHandlePositions must have exactly 3 positions');
  }

  const [start, end, perp] = positions;

  // Calculate the transformation matrix from the three handle positions
  // The matrix maps from gradient space (0,0) to (1,0) to the actual positions
  // start = origin, end = x-axis direction, perp = y-axis direction

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const px = perp.x - start.x;
  const py = perp.y - start.y;

  return [
    [dx, dy, start.x],
    [px, py, start.y]
  ];
};

/**
 * Convert gradient fills from gradientHandlePositions to gradientTransform
 */
const convertGradientFills = (fills: any[]): any[] => {
  if (!Array.isArray(fills)) return fills;

  return fills.map(fill => {
    if (!fill || typeof fill !== 'object') return fill;

    // Check if this is a gradient fill with gradientHandlePositions
    if (fill.gradientHandlePositions &&
        (fill.type === 'GRADIENT_LINEAR' ||
         fill.type === 'GRADIENT_RADIAL' ||
         fill.type === 'GRADIENT_ANGULAR' ||
         fill.type === 'GRADIENT_DIAMOND')) {

      const { gradientHandlePositions, ...rest } = fill;

      try {
        const gradientTransform = convertGradientHandlePositionsToTransform(gradientHandlePositions);
        return {
          ...rest,
          gradientTransform
        };
      } catch (e) {
        console.warn('Failed to convert gradientHandlePositions:', e);
        return fill;
      }
    }

    return fill;
  });
};

const normalizeNodeProps = (node: any) => {
  const props = { ...node };
  if (
    ['FRAME', 'COMPONENT', 'INSTANCE', 'GROUP'].includes(node.type) &&
    !props.fills &&
    Array.isArray(props.backgrounds)
  ) {
    props.fills = props.backgrounds;
  }

  // Convert gradient fills from gradientHandlePositions to gradientTransform
  if (props.fills) {
    props.fills = convertGradientFills(props.fills);
  }
  if (props.backgrounds) {
    props.backgrounds = convertGradientFills(props.backgrounds);
  }
  if (props.strokes) {
    props.strokes = convertGradientFills(props.strokes);
  }

  return props;
};

const describeNode = (node: any) => {
  if (!node) {
    return 'unknown';
  }
  return node.name || node.id || node.type || 'unnamed';
};

rendererFactories.TEXT = (node?: TextNode) => async (props: any = {}) => {
  const textNode = node || props.node || figma.createText();

  const cleanProps = { ...props };
  delete cleanProps.fillStyleId;
  delete cleanProps.strokeStyleId;
  delete cleanProps.effectStyleId;
  delete cleanProps.backgroundStyleId;
  delete cleanProps.textStyleId; // Handle separately

  baseNodeMixin(textNode)(cleanProps);
  layoutMixin(textNode)(cleanProps);
  await asyncGeometryMixin(textNode, props);
  exportMixin(textNode)(cleanProps);
  blendMixin(textNode)(cleanProps);
  sceneNodeMixin(textNode)(cleanProps);
  constraintsMixin(textNode)(cleanProps);

  const fontName = props.fontName || DEFAULT_FONT;
  if (fontName) {
    await figma.loadFontAsync(fontName as FontName);
    textNode.fontName = fontName;
  }

  if (
    props.hasDefinedWidth &&
    isValidSize(props.width) &&
    isValidSize(textNode.height) &&
    !props.textAutoResize
  ) {
    textNode.resize(props.width, textNode.height);
    textNode.textAutoResize = 'HEIGHT';
  } else {
    textNode.textAutoResize = props.textAutoResize || 'WIDTH_AND_HEIGHT';
  }

  // Apply text properties including characters
  patchedTextPropsAssign(textNode)(cleanProps);

  if (props.textStyleId) {
    await textNode.setTextStyleIdAsync(props.textStyleId);
  }

  return textNode;
};

rendererFactories.VECTOR = (node?: VectorNode) => async (props: any = {}) => {
  const vectorNode = node || props.node || figma.createVector();

  const cleanProps = { ...props };
  delete cleanProps.fillStyleId;
  delete cleanProps.strokeStyleId;
  delete cleanProps.effectStyleId;
  delete cleanProps.backgroundStyleId;

  baseNodeMixin(vectorNode)(cleanProps);
  layoutMixin(vectorNode)(cleanProps);
  await asyncGeometryMixin(vectorNode, props);
  exportMixin(vectorNode)(cleanProps);
  blendMixin(vectorNode)(cleanProps);
  sceneNodeMixin(vectorNode)(cleanProps);
  constraintsMixin(vectorNode)(cleanProps);

  // Handle vector-specific properties
  try {
    if (props.vectorPaths) {
      vectorNode.vectorPaths = props.vectorPaths;
    }
    if (props.vectorNetwork) {
      vectorNode.vectorNetwork = props.vectorNetwork;
    }
    if (props.handleMirroring !== undefined) {
      vectorNode.handleMirroring = props.handleMirroring;
    }
  } catch (error) {
    console.warn(`Failed to set vector properties for ${describeNode(vectorNode)}:`, error);
  }

  return vectorNode;
};

rendererFactories.RECTANGLE = (node?: RectangleNode) => async (props: any = {}) => {
  const rectangleNode = node || props.node || figma.createRectangle();

  const cleanProps = { ...props };
  delete cleanProps.fillStyleId;
  delete cleanProps.strokeStyleId;
  delete cleanProps.effectStyleId;
  delete cleanProps.backgroundStyleId;

  baseNodeMixin(rectangleNode)(cleanProps);
  layoutMixin(rectangleNode)(cleanProps);
  await asyncGeometryMixin(rectangleNode, props);
  exportMixin(rectangleNode)(cleanProps);
  blendMixin(rectangleNode)(cleanProps);
  sceneNodeMixin(rectangleNode)(cleanProps);
  constraintsMixin(rectangleNode)(cleanProps);

  // Explicitly set corner radius properties
  rectangleNode.cornerRadius = props.cornerRadius || 0;
  rectangleNode.topLeftRadius = props.topLeftRadius || props.cornerRadius || 0;
  rectangleNode.topRightRadius = props.topRightRadius || props.cornerRadius || 0;
  rectangleNode.bottomLeftRadius = props.bottomLeftRadius || props.cornerRadius || 0;
  rectangleNode.bottomRightRadius = props.bottomRightRadius || props.cornerRadius || 0;

  return rectangleNode;
};

rendererFactories.ELLIPSE = (node?: EllipseNode) => async (props: any = {}) => {
  const ellipseNode = node || props.node || figma.createEllipse();

  const cleanProps = { ...props };
  delete cleanProps.fillStyleId;
  delete cleanProps.strokeStyleId;
  delete cleanProps.effectStyleId;
  delete cleanProps.backgroundStyleId;

  baseNodeMixin(ellipseNode)(cleanProps);
  layoutMixin(ellipseNode)(cleanProps);
  await asyncGeometryMixin(ellipseNode, props);
  exportMixin(ellipseNode)(cleanProps);
  blendMixin(ellipseNode)(cleanProps);
  sceneNodeMixin(ellipseNode)(cleanProps);
  constraintsMixin(ellipseNode)(cleanProps);

  return ellipseNode;
};

rendererFactories.FRAME = (node?: FrameNode) => async (props: any = {}) => {
  const frameNode = node || props.node || figma.createFrame();

  const cleanProps = { ...props };
  delete cleanProps.fillStyleId;
  delete cleanProps.strokeStyleId;
  delete cleanProps.effectStyleId;
  delete cleanProps.backgroundStyleId;

  baseNodeMixin(frameNode)(cleanProps);
  layoutMixin(frameNode)(cleanProps);
  autoLayoutMixin(frameNode)(cleanProps);
  await asyncGeometryMixin(frameNode, props);
  exportMixin(frameNode)(cleanProps);
  blendMixin(frameNode)(cleanProps);
  sceneNodeMixin(frameNode)(cleanProps);
  constraintsMixin(frameNode)(cleanProps);

  // Explicitly set corner radius properties for frames
  if (props.cornerRadius !== undefined) {
    frameNode.cornerRadius = props.cornerRadius;
    frameNode.topLeftRadius = props.topLeftRadius || props.cornerRadius;
    frameNode.topRightRadius = props.topRightRadius || props.cornerRadius;
    frameNode.bottomLeftRadius = props.bottomLeftRadius || props.cornerRadius;
    frameNode.bottomRightRadius = props.bottomRightRadius || props.cornerRadius;
  }

  return frameNode;
};

rendererFactories.COMPONENT = ((node?: ComponentNode) => async (props: any = {}) => {
  const componentNode = node || props.node || figma.createComponent();

  const cleanProps = { ...props };
  delete cleanProps.fillStyleId;
  delete cleanProps.strokeStyleId;
  delete cleanProps.effectStyleId;
  delete cleanProps.backgroundStyleId;

  baseNodeMixin(componentNode)(cleanProps);
  layoutMixin(componentNode)(cleanProps);
  autoLayoutMixin(componentNode)(cleanProps);
  await asyncGeometryMixin(componentNode, props);
  exportMixin(componentNode)(cleanProps);
  blendMixin(componentNode)(cleanProps);
  sceneNodeMixin(componentNode)(cleanProps);
  constraintsMixin(componentNode)(cleanProps);

  return componentNode;
}) as any;

rendererFactories.COMPONENTSET = ((node?: FrameNode) => async (props: any = {}) => {
  const componentSetNode = node || props.node || figma.createFrame();

  const cleanProps = { ...props };
  delete cleanProps.fillStyleId;
  delete cleanProps.strokeStyleId;
  delete cleanProps.effectStyleId;
  delete cleanProps.backgroundStyleId;

  baseNodeMixin(componentSetNode)(cleanProps);
  layoutMixin(componentSetNode)(cleanProps);
  autoLayoutMixin(componentSetNode)(cleanProps);
  await asyncGeometryMixin(componentSetNode, props);
  exportMixin(componentSetNode)(cleanProps);
  blendMixin(componentSetNode)(cleanProps);
  sceneNodeMixin(componentSetNode)(cleanProps);
  constraintsMixin(componentSetNode)(cleanProps);

  return componentSetNode;
}) as any;

rendererFactories.SVG = (node?: any) => async (props: any = {}) => {
  // Create SVG node using Figma's createNodeFromSvg
  const svgNode = node || props.node || figma.createNodeFromSvg(props.source);

  const cleanProps = { ...props };
  delete cleanProps.fillStyleId;
  delete cleanProps.strokeStyleId;
  delete cleanProps.effectStyleId;
  delete cleanProps.backgroundStyleId;
  delete cleanProps.source; // Don't pass source to mixins

  baseNodeMixin(svgNode)(cleanProps);
  layoutMixin(svgNode)(cleanProps);
  await asyncGeometryMixin(svgNode, props);
  exportMixin(svgNode)(cleanProps);
  blendMixin(svgNode)(cleanProps);
  sceneNodeMixin(svgNode)(cleanProps);
  constraintsMixin(svgNode)(cleanProps);

  return svgNode;
};



async function traverseAndRenderNode(node: any, parentNode: ChildrenMixin) {
  try {
    // Special handling for GROUP nodes - create children first, then group them
    if (node.type === 'GROUP') {
      const childrenNodes: SceneNode[] = [];
      
      // First, create all children and append them to the actual parent
      // This is necessary because figma.group() requires nodes to already be on the canvas
      if (Array.isArray(node.children) && node.children.length > 0) {
        for (const child of node.children) {
          // Recursively create child nodes (with their descendants) and append to parent temporarily
          const childNode = await traverseAndRenderNode(child, parentNode);
          if (childNode) {
            childrenNodes.push(childNode);
          }
        }
      }

      // Create the group with the children that are now on the canvas
      if (childrenNodes.length === 0) {
        console.warn(`GROUP ${node.name || node.id} has no children, skipping`);
        return null;
      }

      // Group the nodes - figma.group expects nodes to be children of the parent already
      console.log(`About to create group with ${childrenNodes.length} children`);
      console.log(`figma.group type: ${typeof figma.group}`);
      console.log(`figma object keys:`, Object.keys(figma).filter(k => k.includes('group')));
      
      if (typeof figma.group !== 'function') {
        console.error('figma.group is not a function!');
        throw new Error(`figma.group is not available. Type: ${typeof figma.group}`);
      }
      
      const groupNode = figma.group(childrenNodes, parentNode as BaseNode & ChildrenMixin);

      // Apply properties to the group using mixins
      const normalizedProps = normalizeNodeProps(node);
      const cleanProps = { ...normalizedProps };
      delete cleanProps.fillStyleId;
      delete cleanProps.strokeStyleId;
      delete cleanProps.effectStyleId;
      delete cleanProps.backgroundStyleId;

      // Apply mixins - note that groups have limited properties
      baseNodeMixin(groupNode)(cleanProps);
      await asyncGeometryMixin(groupNode, normalizedProps);
      exportMixin(groupNode)(cleanProps);
      blendMixin(groupNode)(cleanProps);
      sceneNodeMixin(groupNode)(cleanProps);

      // Ensure position is set for absolute positioning in auto-layout
      if (normalizedProps.x !== undefined) groupNode.x = normalizedProps.x;
      if (normalizedProps.y !== undefined) groupNode.y = normalizedProps.y;

      console.log(`Created GROUP:${node.name || node.id} -> ${describeNode(parentNode)}`);
      return groupNode;
    }

    const factory = rendererFactories[node.type];
    if (!factory) {
      console.warn(`Unsupported node type: ${node.type}`);
      return null;
    }

    const renderer = factory(undefined);
    const normalizedProps = normalizeNodeProps(node);
    // Handle both sync and async renderers
    const renderResult = renderer(normalizedProps);
    const newNode = renderResult && typeof renderResult.then === 'function'
      ? await renderResult
      : renderResult;

    if (!newNode) {
      return null;
    }

    console.log(`Appending ${node.type}:${node.name || node.id} -> ${describeNode(parentNode)}`);
    parentNode.appendChild(newNode);

    if (Array.isArray(node.children) && node.children.length > 0 && 'appendChild' in newNode) {
      for (const child of node.children) {
        console.log(`Traversing child ${child.type}:${child.name || child.id} of parent ${describeNode(newNode)}`);
        await traverseAndRenderNode(child, newNode as unknown as ChildrenMixin);
      }
    }

    return newNode;
  } catch (error) {
    console.error(`Error rendering node ${node.type}:${node.name || node.id}:`, error);
    return null;
  }
}

/**
 * @description 将 JSON 文档渲染到当前 Figma 文件。
 * @param data JSON 化的 Figma 文档
 */
export const renderJSONRootToFigma = async (data: SerializedDocumentNode) => {
  const document = figma.root;
  for (const serializedPage of data.children) {
    const existingPage = document.children.find(
      (child): child is PageNode => child.type === 'PAGE' && child.id === serializedPage.id
    );

    let page: PageNode;
    if (existingPage) {
      page = existingPage;
    } else {
      page = figma.createPage();
      document.appendChild(page);
    }

    pageMixin(page as any)(serializedPage as any);
    await (figma as any).setCurrentPageAsync(page);

    const pageChildren = Array.isArray(serializedPage.children) ? [...serializedPage.children].reverse() : [];
    for (const serializedChild of pageChildren) {
      await traverseAndRenderNode(serializedChild, page);
    }
  }
};

// renderJSONToFigma(test);


// export const render = (bridge: PlatformBridge) => ({
//   element,
//   container,
// }: { element: ReactElement, container: FrameNode }) => {
//   console.log({ bridge, element, container });
// }
