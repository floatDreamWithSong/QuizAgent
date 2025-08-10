'use client';
import React, { useState, useMemo } from 'react';
import CytoscapeComponent from 'react-cytoscapejs';
import cytoscape from 'cytoscape';
import COSEBilkent from 'cytoscape-cose-bilkent';

cytoscape.use(COSEBilkent);

interface Node {
  id: string;
  label: string;
  type: 'point' | 'module';
  detail?: string;
  weight: number;
  parentId?: string; // 父节点ID
  isRoot?: boolean; // 是否为根节点
}

interface Edge {
  source: string;
  target: string;
}

/* -------------------- 图组件 -------------------- */
interface GraphProps {
  nodes: Node[];
  edges: Edge[];
  onNodeClick: (node: Node) => void;
}

const KnowledgeGraph: React.FC<GraphProps> = ({ nodes, edges, onNodeClick }) => {
  // 计算总权重，用于节点尺寸比例
  const totalWeight = useMemo(() => nodes.reduce((s, n) => s + n.weight, 0), [nodes]);

  const elements = [
    ...nodes.map(n => ({
      data: {
        id: n.id,
        label: `${n.label} (${n.weight})`,
        type: n.type,
        detail: n.detail,
        weight: n.weight,
        // 节点尺寸 = 权重比例 * 100px（最小 20）
        size: Math.max(20, (n.weight / totalWeight) * 100),
      },
    })),
    ...edges.map(e => ({ data: e })),
  ];

  return (
    <CytoscapeComponent
      elements={elements}
      style={{ width: '100%', height: '100vh' }}
      cy={cy => {
        // 点击节点时把完整数据传回父级
        cy.on('tap', 'node', evt => {
          const node = evt.target;
          const data = node.data() as Node;
          onNodeClick(data);
        });
      }}
      stylesheet={[
        {
          selector: 'node',
          style: {
            label: 'data(label)',
            'text-valign': 'center',
            'text-halign': 'center',
            width: 'data(size)',
            height: 'data(size)',
            'font-size': 12,
            'background-color': '#007bff',
            color: '#fff',
          },
        },
        {
          selector: 'node[type="module"]',
          style: {
            'background-color': '#28a745',
            shape: 'round-rectangle',
          },
        },
        {
          selector: 'edge',
          style: {
            'curve-style': 'bezier',
            'target-arrow-shape': 'triangle',
            'line-color': '#ccc',
            'target-arrow-color': '#ccc',
            'font-size': 10,
          },
        },
      ]}
      layout={{ name: 'cose-bilkent' }}
    />
  );
};

/* -------------------- 主页面 -------------------- */
export default function App() {
  // 用 useState 管理节点，支持实时更新
  const [nodes, setNodes] = useState<Node[]>([
    { id: 'm1', label: '前端技术', type: 'module', weight: 100, detail: '前端技术栈总览', isRoot: true },
    { id: 'm2', label: 'React生态', type: 'module', weight: 40, detail: 'React相关技术栈', parentId: 'm1' },
    { id: 'm3', label: '构建工具', type: 'module', weight: 35, detail: '前端构建和打包工具', parentId: 'm1' },
    { id: 'p1', label: 'React', type: 'point', weight: 25, detail: '用于构建 UI 的库', parentId: 'm1' },
    { id: 'p2', label: 'React Hooks', type: 'point', weight: 20, detail: 'React函数组件状态管理', parentId: 'm2' },
    { id: 'p3', label: 'Next.js', type: 'point', weight: 20, detail: 'React 全栈框架', parentId: 'm2' },
    { id: 'p4', label: 'Webpack', type: 'point', weight: 20, detail: '模块打包工具', parentId: 'm3' },
    { id: 'p5', label: 'Vite', type: 'point', weight: 15, detail: '快速的构建工具', parentId: 'm3' },
  ]);

  const edges: Edge[] = [
    { source: 'm1', target: 'm2' },
    { source: 'm1', target: 'm3' },
    { source: 'm1', target: 'p1' },
    { source: 'm2', target: 'p2' },
    { source: 'm2', target: 'p3' },
    { source: 'm3', target: 'p4' },
    { source: 'm3', target: 'p5' },
  ];

  // 当前选中的节点
  const [active, setActive] = useState<Node | null>(null);

  // 获取子节点
  const getChildren = (parentId: string): Node[] => {
    return nodes.filter(n => n.parentId === parentId);
  };

  // 获取兄弟节点
  const getSiblings = (nodeId: string): Node[] => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node?.parentId) return [];
    return nodes.filter(n => n.parentId === node.parentId && n.id !== nodeId);
  };

  // 递归计算子节点权重变化
  const scaleChildrenWeights = (
    allNodes: Node[], 
    parentId: string, 
    oldParentWeight: number, 
    newParentWeight: number
  ): Node[] => {
    if (oldParentWeight === 0) return allNodes; // 避免除零错误
    
    const children = allNodes.filter(n => n.parentId === parentId);
    if (children.length === 0) return allNodes;

    const scale = newParentWeight / oldParentWeight;
    let result = [...allNodes];
    
    // 第一步：更新直接子节点的权重
    result = result.map(node => {
      if (node.parentId === parentId) {
        const newChildWeight = Math.max(1, Math.round(node.weight * scale));
        return { ...node, weight: newChildWeight };
      }
      return node;
    });
    
    // 第二步：递归处理每个子节点的子节点
    for (const child of children) {
      const oldChildWeight = child.weight;
      const newChildWeight = Math.max(1, Math.round(oldChildWeight * scale));
      if (newChildWeight !== oldChildWeight) {
        result = scaleChildrenWeights(result, child.id, oldChildWeight, newChildWeight);
      }
    }
    
    return result;
  };

  // 权重调整函数
  const changeWeight = (id: string, delta: number) => {
    setNodes(prev => {
      const targetNode = prev.find(n => n.id === id);
      if (!targetNode) return prev;

      // 如果是根节点，权重固定为100
      if (targetNode.isRoot) {
        return prev;
      }

      const oldWeight = targetNode.weight;
      const newWeight = Math.max(1, targetNode.weight + delta);
      
      // 获取兄弟节点
      const siblings = prev.filter(n => n.parentId === targetNode.parentId && n.id !== id);
      
      if (siblings.length === 0) {
        let updatedNodes = prev.map(n => n.id === id ? { ...n, weight: newWeight } : n);
        
        // 如果当前节点有子节点，需要按比例调整子节点权重
        const children = prev.filter(n => n.parentId === id);
        if (children.length > 0) {
          updatedNodes = scaleChildrenWeights(updatedNodes, id, oldWeight, newWeight);
        }
        
        return updatedNodes;
      }

      // 计算父节点的总权重限制
      const parent = prev.find(n => n.id === targetNode.parentId);
      const parentWeight = parent?.weight || 100; // 如果没有父节点，默认为100
      
      // 计算兄弟节点当前总权重
      const siblingsWeight = siblings.reduce((sum, n) => sum + n.weight, 0);
      const totalAvailable = parentWeight - newWeight;
      
      if (totalAvailable <= 0) {
        // 如果新权重太大，设置为最大可能值
        const maxWeight = parentWeight - siblings.length;
        let updatedNodes = prev.map(n => {
          if (n.id === id) return { ...n, weight: Math.max(1, maxWeight) };
          if (siblings.find(s => s.id === n.id)) return { ...n, weight: 1 };
          return n;
        });
        
        // 处理子节点权重缩放
        const finalWeight = Math.max(1, maxWeight);
        if (finalWeight !== oldWeight) {
          updatedNodes = scaleChildrenWeights(updatedNodes, id, oldWeight, finalWeight);
        }
        
        return updatedNodes;
      }

      // 按比例重新分配兄弟节点权重
      const scale = totalAvailable / siblingsWeight;
      
      let updatedNodes = prev.map(n => {
        if (n.id === id) {
          return { ...n, weight: newWeight };
        }
        if (siblings.find(s => s.id === n.id)) {
          const newSiblingWeight = Math.max(1, Math.round(n.weight * scale));
          return { ...n, weight: newSiblingWeight };
        }
        return n;
      });
      
      // 如果当前节点有子节点，按比例调整子节点权重
      const children = prev.filter(n => n.parentId === id);
      if (children.length > 0 && newWeight !== oldWeight) {
        updatedNodes = scaleChildrenWeights(updatedNodes, id, oldWeight, newWeight);
      }
      
      return updatedNodes;
    });
  };

  return (
    <div className='flex h-screen w-screen'>
      {/* 图区域 */}
      <div className={active ? 'w-3/4' : 'w-full'}>
        <KnowledgeGraph
          nodes={nodes}
          edges={edges}
          onNodeClick={setActive}
        />
      </div>

      {/* 侧边详情面板 */}
      {active && (
        <div
          className='w-1/4'
        >
          {/* 节点信息头部 */}
          <div style={{ borderBottom: '1px solid #eee', paddingBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 style={{ margin: 0, color: '#333', fontSize: '18px' }}>{active.label}</h3>
              <button 
                onClick={() => setActive(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '20px',
                  cursor: 'pointer',
                  color: '#666',
                  padding: '4px 8px',
                  borderRadius: '4px',
                }}
                onMouseOver={(e) => e.currentTarget.style.background = '#f0f0f0'}
                onMouseOut={(e) => e.currentTarget.style.background = 'none'}
              >
                ×
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span 
                style={{
                  backgroundColor: active.type === 'module' ? '#28a745' : '#007bff',
                  color: 'white',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
              >
                {active.type === 'module' ? '模块' : '知识点'}
              </span>
              {active.isRoot && (
                <span 
                  style={{
                    backgroundColor: '#ffc107',
                    color: '#333',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  根节点
                </span>
              )}
            </div>
          </div>

          {/* 详细信息 */}
          <div>
            <h4 style={{ margin: '0 0 8px 0', color: '#555' }}>详细描述</h4>
            <p style={{ margin: 0, color: '#666', lineHeight: '1.5' }}>{active.detail}</p>
          </div>

          {/* 权重信息 */}
          <div>
            <h4 style={{ margin: '0 0 8px 0', color: '#555' }}>权重信息</h4>
            <div style={{ 
              background: '#f8f9fa', 
              padding: '12px', 
              borderRadius: '8px',
              border: '1px solid #e9ecef'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>当前权重：</span>
                <strong style={{ color: '#007bff' }}>{active.weight}</strong>
              </div>
              {active.parentId && (
                <div style={{ fontSize: '12px', color: '#666' }}>
                  父节点：{nodes.find(n => n.id === active.parentId)?.label}
                </div>
              )}
              {getChildren(active.id).length > 0 && (
                <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                  子节点数量：{getChildren(active.id).length}
                  <br />
                  子节点权重总和：{getChildren(active.id).reduce((sum, child) => sum + child.weight, 0)}
                </div>
              )}
              {active.parentId && (
                <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                  同层权重总和：{[active, ...getSiblings(active.id)].reduce((sum, node) => sum + node.weight, 0)}
                </div>
              )}
            </div>
          </div>

          {/* 权重调整 */}
          {!active.isRoot && (
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: '#555' }}>权重调整</h4>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button 
                  onClick={() => changeWeight(active.id, -1)}
                  style={{
                    padding: '8px 12px',
                    background: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = '#c82333'}
                  onMouseOut={(e) => e.currentTarget.style.background = '#dc3545'}
                >
                  -1
                </button>
                <button 
                  onClick={() => changeWeight(active.id, 1)}
                  style={{
                    padding: '8px 12px',
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = '#218838'}
                  onMouseOut={(e) => e.currentTarget.style.background = '#28a745'}
                >
                  +1
                </button>
                <button 
                  onClick={() => changeWeight(active.id, 5)}
                  style={{
                    padding: '8px 12px',
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = '#0056b3'}
                  onMouseOut={(e) => e.currentTarget.style.background = '#007bff'}
                >
                  +5
                </button>
              </div>
              <div style={{ fontSize: '12px', color: '#666', marginTop: 8 }}>
                调整权重时，兄弟节点会自动重新分配权重
                {getChildren(active.id).length > 0 && (
                  <div style={{ marginTop: 4 }}>
                    有子节点的模块权重变化时，子节点会按原比例缩放
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 层级关系 */}
          {(active.parentId || getChildren(active.id).length > 0) && (
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: '#555' }}>层级关系</h4>
              <div style={{ 
                background: '#f8f9fa', 
                padding: '12px', 
                borderRadius: '8px',
                border: '1px solid #e9ecef',
                fontSize: '14px'
              }}>
                {active.parentId && (
                  <div style={{ marginBottom: 8 }}>
                    <strong>父节点：</strong> {nodes.find(n => n.id === active.parentId)?.label}
                  </div>
                )}
                {getSiblings(active.id).length > 0 && (
                  <div style={{ marginBottom: 8 }}>
                    <strong>兄弟节点：</strong>
                    <div style={{ marginTop: 4, paddingLeft: 8 }}>
                      {getSiblings(active.id).map(sibling => (
                        <div key={sibling.id} style={{ color: '#666', fontSize: '12px' }}>
                          • {sibling.label} (权重: {sibling.weight})
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {getChildren(active.id).length > 0 && (
                  <div>
                    <strong>子节点：</strong>
                    <div style={{ marginTop: 4, paddingLeft: 8 }}>
                      {getChildren(active.id).map(child => (
                        <div key={child.id} style={{ color: '#666', fontSize: '12px' }}>
                          • {child.label} (权重: {child.weight})
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}