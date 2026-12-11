import dagre from "@dagrejs/dagre";
import {
   Background,
   BackgroundVariant,
   getViewportForBounds,
   Panel,
   Position,
   ReactFlow,
   ReactFlowProvider,
   useReactFlow,
   type BuiltInEdge,
   type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { toPng } from "html-to-image";
import { useMemo, useState } from "react";
import {
   CarthaginianIdeas,
   getIdeaDesc,
   type CarthaginianIdea,
   type IdeaDefinition,
} from "../../../shared/definitions/IdeaDefinitions";
import { getCarthageCivilizationIdeas } from "../../../shared/logic/BuildingLogic";
import { Config } from "../../../shared/logic/Config";
import type { GameState } from "../../../shared/logic/GameState";
import { cls, entriesOf } from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { useGameState } from "../Global";
import { useRemSize } from "../utilities/UIScaling";
import { hideModal } from "./GlobalModal";
import { getIdeaState, IdeaNode, unlockIdea, type IdeaState } from "./IdeaNode";
import "./IdeaTreeModal.css";

// In rem, to match the node size in IdeaTreeModal.css
const nodeWidthRem = 13.6;
const nodeHeightRem = 7.6;

function getLayoutElements({ nodes, edges }: { nodes: Node[]; edges: BuiltInEdge[] }, remSize: number) {
   const nodeWidth = nodeWidthRem * remSize;
   const nodeHeight = nodeHeightRem * remSize;
   const dagreGraph = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
   dagreGraph.setGraph({ rankdir: "TB", nodesep: remSize, ranksep: 2.4 * remSize });

   nodes.forEach((node) => {
      dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
   });

   edges.forEach((edge) => {
      dagreGraph.setEdge(edge.source, edge.target);
   });

   dagre.layout(dagreGraph);

   const newNodes = nodes.map((node) => {
      const nodeWithPosition = dagreGraph.node(node.id);
      const newNode: Node = {
         ...node,
         sourcePosition: Position.Bottom,
         targetPosition: Position.Top,
         // We are shifting the dagre node position (anchor=center center) to the top left
         // so it matches the React Flow node anchor point (top left).
         position: {
            x: nodeWithPosition.x - nodeWidth / 2,
            y: nodeWithPosition.y - nodeHeight / 2,
         },
      };

      return newNode;
   });

   return {
      nodes: newNodes,
      edges: edges.map((edge) => ({ ...edge, pathOptions: { offset: 0.4 * remSize } })),
   };
}

function getNodesAndEdges<K extends string, V>(
   ideas: Record<K, IdeaDefinition<V>>,
): { nodes: Node[]; edges: BuiltInEdge[] } {
   const nodes: Node[] = [];
   const edges: BuiltInEdge[] = [];
   const dict = entriesOf(ideas).reverse();
   for (const [key, idea] of dict) {
      nodes.push({
         id: key,
         position: { x: 0, y: 0 },
         data: { upgrade: idea.upgrade, requires: idea.requires, selected: false },
         type: "IdeaNode",
      });
      idea.requires.forEach((parent) => {
         edges.push({
            id: `${key}-${parent}`,
            source: parent as string,
            target: key,
            type: "step",
         });
      });
   }
   return { nodes, edges };
}

const fitViewOptions = { maxZoom: 1, padding: 0.03 };

const edgeStyles: Record<IdeaState, React.CSSProperties> = {
   unlocked: { stroke: "#3a9a4a", strokeWidth: 2 },
   unlockable: { stroke: "#000080", strokeWidth: 2, strokeDasharray: "6 4" },
   locked: { stroke: "#c8c8c8", strokeWidth: 1 },
};

// Edges from the same parent share their first segment: the one drawn last decides how it looks
const edgeDrawOrder: Record<IdeaState, number> = { locked: 0, unlockable: 1, unlocked: 2 };

const imageWidth = 2500 * 2;
const imageHeight = 1000 * 2;

export function IdeaTreeModal(): React.ReactNode {
   return (
      <div className="window" style={{ width: "unset" }}>
         <div className="title-bar">
            <div className="title-bar-text">{$t(L.CivilizationIdeas)}</div>
            <div className="title-bar-controls">
               <button onClick={hideModal} aria-label="Close"></button>
            </div>
         </div>
         <div className="window-body">
            <ReactFlowProvider>
               <IdeaTree />
            </ReactFlowProvider>
         </div>
      </div>
   );
}

function IdeaTree(): React.ReactNode {
   const gs = useGameState();
   const { zoomIn, zoomOut, fitView } = useReactFlow();
   const remSize = useRemSize();
   const { nodes, edges } = useMemo(
      () => getLayoutElements(getNodesAndEdges(CarthaginianIdeas), remSize),
      [remSize],
   );
   const [selected, setSelected] = useState(() => getDefaultSelection(gs));
   const { total, used } = getCarthageCivilizationIdeas(gs);
   const states = {} as Record<string, IdeaState>;
   for (const [key, idea] of entriesOf(CarthaginianIdeas)) {
      states[key] = getIdeaState(gs, idea.upgrade, idea.requires);
   }
   const unlockedCount = Object.values(states).filter((s) => s === "unlocked").length;
   // Only replace the selected node: a new node object makes React Flow measure it again
   const styledNodes = useMemo(
      () =>
         nodes.map((node) =>
            node.id === selected ? { ...node, data: { ...node.data, selected: true } } : node,
         ),
      [nodes, selected],
   );
   const styledEdges = edges
      .map((edge) => ({ ...edge, style: edgeStyles[states[edge.target]] }))
      .sort((a, b) => edgeDrawOrder[states[a.target]] - edgeDrawOrder[states[b.target]]);
   return (
      <>
         <div className="row mb10">
            <div className="row g10">
               <div>
                  {$t(L.IdeaPoints)}:{" "}
                  <b>
                     {total - used}/{total}
                  </b>
               </div>
               <div>
                  {$t(L.UnlockedIdeas)}:{" "}
                  <b>
                     {unlockedCount}/{nodes.length}
                  </b>
               </div>
            </div>
            <div className="f1" />
            <button style={{ padding: "0 0.5rem" }} onClick={() => zoomOut()}>
               <div className="m-icon small">zoom_out</div>
            </button>
            <button style={{ padding: "0 0.5rem" }} onClick={() => zoomIn()}>
               <div className="m-icon small">zoom_in</div>
            </button>
            <button style={{ padding: "0 0.5rem" }} onClick={() => fitView(fitViewOptions)}>
               <div className="m-icon small">fit_screen</div>
            </button>
         </div>
         <div
            className="inset-shallow white"
            style={{ width: "121.4rem", height: "83.2rem", maxWidth: "90vw", maxHeight: "80vh" }}
         >
            <ReactFlow
               zoomOnDoubleClick={false}
               nodesConnectable={false}
               nodesDraggable={false}
               nodesFocusable={false}
               edgesFocusable={false}
               elementsSelectable={false}
               nodeTypes={{ IdeaNode }}
               nodes={styledNodes}
               edges={styledEdges}
               onNodeClick={(_, node) => setSelected(node.id as CarthaginianIdea)}
               onNodeDoubleClick={(_, node) => {
                  const idea = CarthaginianIdeas[node.id as CarthaginianIdea];
                  if (states[node.id] === "unlockable") {
                     unlockIdea(gs, idea.upgrade, idea.requires);
                  }
               }}
               proOptions={{ hideAttribution: true }}
               minZoom={0.1}
               fitView
               fitViewOptions={fitViewOptions}
            >
               <Background variant={BackgroundVariant.Dots} gap={14} size={1} color="#d4d4d4" />
               <IdeaPanel idea={selected} state={states[selected]} />
               {/* <DownloadButton /> */}
            </ReactFlow>
         </div>
      </>
   );
}

function IdeaPanel({ idea, state }: { idea: CarthaginianIdea; state: IdeaState }): React.ReactNode {
   const gs = useGameState();
   const { upgrade, requires } = CarthaginianIdeas[idea];
   const { total, used } = getCarthageCivilizationIdeas(gs);
   const available = total - used;
   return (
      <Panel
         position="top-right"
         style={{ margin: "1rem", maxHeight: "calc(100% - 2rem)", display: "flex", flexDirection: "column" }}
      >
         <div
            className="window"
            style={{ width: "22rem", minHeight: 0, display: "flex", flexDirection: "column" }}
         >
            <div className="title-bar">
               <div className="title-bar-text">{Config.Upgrade[upgrade].name()}</div>
            </div>
            <div className="window-body nowheel" style={{ minHeight: 0, overflowY: "auto" }}>
               <div className="mb10">{getIdeaDesc(upgrade)}</div>
               {state === "unlocked" && requires.length === 0 ? null : (
                  <div className="mb10">
                     <div className="text-strong mb10">{$t(L.Requires)}</div>
                     {requires.map((u) => (
                        <IdeaRequirement
                           key={u}
                           met={!!gs.unlockedUpgrades[u]}
                           label={Config.Upgrade[u].name()}
                        />
                     ))}
                     {state === "unlocked" ? null : (
                        <IdeaRequirement
                           met={available > 0}
                           label={$t(L.OneIdeaPointAvailable, { available })}
                        />
                     )}
                  </div>
               )}
               {state === "unlocked" ? null : (
                  <button
                     className="w100 text-strong"
                     disabled={state !== "unlockable"}
                     onClick={() => unlockIdea(gs, upgrade, requires)}
                  >
                     {$t(L.UnlockIdea)}
                  </button>
               )}
            </div>
         </div>
      </Panel>
   );
}

function IdeaRequirement({ met, label }: { met: boolean; label: string }): React.ReactNode {
   return (
      <div className="row g5">
         <div className={cls("m-icon small", met ? "text-green" : "text-red")}>
            {met ? "check_circle" : "cancel"}
         </div>
         <div className="f1">{label}</div>
      </div>
   );
}

function getDefaultSelection(gs: GameState): CarthaginianIdea {
   let result: CarthaginianIdea = "RiseOfPunic";
   for (const [key, idea] of entriesOf(CarthaginianIdeas)) {
      const state = getIdeaState(gs, idea.upgrade, idea.requires);
      if (state === "unlockable") {
         return key;
      }
      if (state === "unlocked") {
         result = key;
      }
   }
   return result;
}

function DownloadButton() {
   const { getNodes, getNodesBounds } = useReactFlow();
   return (
      <Panel>
         <button
            onClick={() => {
               const nodesBounds = getNodesBounds(getNodes());
               const viewport = getViewportForBounds(nodesBounds, imageWidth, imageHeight, 2, 10, 100);
               toPng(document.querySelector(".react-flow__viewport") as HTMLElement, {
                  backgroundColor: "#ffffff",
                  width: imageWidth,
                  height: imageHeight,
                  style: {
                     width: `${imageWidth}px`,
                     height: `${imageHeight}px`,
                     transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
                  },
               }).then((dataUrl) => {
                  const a = document.createElement("a");
                  a.setAttribute("download", "reactflow.png");
                  a.setAttribute("href", dataUrl);
                  a.click();
               });
            }}
         >
            Download
         </button>
      </Panel>
   );
}
