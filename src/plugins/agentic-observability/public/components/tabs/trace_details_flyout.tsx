/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useMemo } from 'react';
import {
  EuiFlyout,
  EuiFlyoutHeader,
  EuiFlyoutBody,
  EuiTitle,
  EuiText,
  EuiSpacer,
  EuiFlexGroup,
  EuiFlexItem,
  EuiHealth,
  EuiTabbedContent,
  EuiCodeBlock,
  EuiButtonIcon,
  EuiPanel,
  EuiIcon,
  EuiBadge,
  EuiTreeViewProps,
} from '@elastic/eui';

interface TraceDetailsProps {
  trace: any;
  onClose: () => void;
}

interface TreeNode {
  label: string;
  id: string;
  icon: React.ReactNode;
  children?: TreeNode[];
  kind?: string;
  tokens?: number;
  latency?: string;
}

export const TraceDetailsFlyout: React.FC<TraceDetailsProps> = ({ trace, onClose }) => {
  const [selectedTab, setSelectedTab] = useState('trace-tree');

  // Flatten tree structure for navigation
  const flattenTree = (nodes: TreeNode[], result: TreeNode[] = []): TreeNode[] => {
    nodes.forEach((node) => {
      result.push(node);
      if (node.children) {
        flattenTree(node.children, result);
      }
    });
    return result;
  };

  // Mock trace tree data with more details
  const traceTreeData: TreeNode[] = [
    {
      label: 'TripAgentGraph',
      id: 'trip-agent',
      icon: <EuiIcon type="dot" color="warning" />,
      kind: 'AGENT',
      tokens: 1847,
      latency: '11.51s',
      children: [
        {
          label: 'research_agent',
          id: 'research-1',
          icon: <EuiIcon type="dot" color="secondary" />,
          kind: 'CHAIN',
          tokens: 157,
          latency: '1.57s',
          children: [
            {
              label: 'ChatOpenAI',
              id: 'chat-1',
              icon: <EuiIcon type="dot" color="danger" />,
              kind: 'LLM',
              tokens: 167,
              latency: '0.82s',
            },
          ],
        },
        {
          label: 'essential_info',
          id: 'essential',
          icon: <EuiIcon type="dot" color="secondary" />,
          kind: 'CHAIN',
          tokens: 121,
          latency: '0.74s',
          children: [
            {
              label: 'ChatOpenAI',
              id: 'chat-2',
              icon: <EuiIcon type="dot" color="danger" />,
              kind: 'LLM',
              tokens: 121,
              latency: '0.74s',
            },
          ],
        },
        {
          label: 'local_agent',
          id: 'local',
          icon: <EuiIcon type="dot" color="secondary" />,
          kind: 'CHAIN',
          tokens: 681,
          latency: '2.62s',
          children: [
            {
              label: 'VectorStoreRetriever',
              id: 'vector-1',
              icon: <EuiIcon type="dot" color="success" />,
              kind: 'RETRIEVE',
              latency: '0.39s',
            },
            {
              label: 'ChatOpenAI',
              id: 'chat-3',
              icon: <EuiIcon type="dot" color="danger" />,
              kind: 'LLM',
              tokens: 425,
              latency: '1.38s',
            },
          ],
        },
        {
          label: 'local_flavor',
          id: 'flavor-1',
          icon: <EuiIcon type="dot" color="primary" />,
          tokens: 87,
          latency: '0.64s',
        },
        {
          label: 'local_flavor',
          id: 'flavor-2',
          icon: <EuiIcon type="dot" color="primary" />,
          tokens: 91,
          latency: '0.67s',
        },
        {
          label: 'local_flavor',
          id: 'flavor-3',
          icon: <EuiIcon type="dot" color="primary" />,
          tokens: 79,
          latency: '0.84s',
        },
        {
          label: 'budget_agent',
          id: 'budget',
          icon: <EuiIcon type="dot" color="secondary" />,
          kind: 'CHAIN',
          tokens: 617,
          latency: '5.22s',
          children: [
            {
              label: 'budget_calculator',
              id: 'calc',
              icon: <EuiIcon type="dot" color="primary" />,
              latency: '0.04s',
            },
            {
              label: 'ChatOpenAI',
              id: 'chat-4',
              icon: <EuiIcon type="dot" color="danger" />,
              kind: 'LLM',
              tokens: 312,
              latency: '1.2s',
            },
          ],
        },
      ],
    },
  ];

  const flatNodes = useMemo(() => flattenTree(traceTreeData), []);
  
  // Initialize with the trace that was clicked
  const initialIndex = flatNodes.findIndex(node => node.label === trace.name);
  const [selectedNodeIndex, setSelectedNodeIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  const selectedNode = flatNodes[selectedNodeIndex];

  const handlePrevious = () => {
    if (selectedNodeIndex > 0) {
      setSelectedNodeIndex(selectedNodeIndex - 1);
    }
  };

  const handleNext = () => {
    if (selectedNodeIndex < flatNodes.length - 1) {
      setSelectedNodeIndex(selectedNodeIndex + 1);
    }
  };

  // Create tree items with selection highlighting
  const createTreeItems = (nodes: TreeNode[]): EuiTreeViewProps['items'] => {
    return nodes.map((node) => ({
      label: (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            padding: '4px 8px',
            backgroundColor: node.id === selectedNode.id ? '#E6F1FA' : 'transparent',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
          onClick={() => {
            const index = flatNodes.findIndex(n => n.id === node.id);
            if (index >= 0) setSelectedNodeIndex(index);
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {node.icon}
            <strong>{node.label}</strong>
          </span>
          <span style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#69707D' }}>
            {node.tokens && <span>{node.tokens}</span>}
            {node.latency && <span>{node.latency}</span>}
          </span>
        </div>
      ),
      id: node.id,
      children: node.children ? createTreeItems(node.children) : undefined,
    }));
  };

  const inputJson = {
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'You are a travel research assistant.',
      },
      {
        role: 'user',
        content: 'Research hiking destinations in Patagonia',
      },
    ],
  };

  const outputJson = {
    content: 'Top hiking destinations in Patagonia include...',
    usage: {
      prompt_tokens: 45,
      completion_tokens: 112,
    },
  };

  const tabs = [
    {
      id: 'trace-tree',
      name: 'Trace Tree',
      content: (
        <div style={{ padding: '16px' }}>
          <EuiPanel paddingSize="s">
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {createTreeItems(traceTreeData).map((item) => (
                <div key={item.id} style={{ marginBottom: '4px' }}>
                  {item.label}
                  {item.children && (
                    <div style={{ marginLeft: '24px', marginTop: '4px' }}>
                      {item.children.map((child: any) => (
                        <div key={child.id} style={{ marginBottom: '4px' }}>
                          {child.label}
                          {child.children && (
                            <div style={{ marginLeft: '24px', marginTop: '4px' }}>
                              {child.children.map((grandchild: any) => (
                                <div key={grandchild.id} style={{ marginBottom: '4px' }}>
                                  {grandchild.label}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </EuiPanel>
        </div>
      ),
    },
    {
      id: 'agent-graph',
      name: 'Agent Graph',
      content: (
        <div style={{ padding: '16px' }}>
          <EuiText>
            <p>Agent graph visualization would go here</p>
          </EuiText>
        </div>
      ),
    },
    {
      id: 'timeline',
      name: 'Timeline',
      content: (
        <div style={{ padding: '16px' }}>
          <EuiText>
            <p>Timeline visualization would go here</p>
          </EuiText>
        </div>
      ),
    },
  ];

  const detailTabs = [
    {
      id: 'input',
      name: (
        <span>
          <EuiIcon type="arrowDown" size="s" /> Input
        </span>
      ),
      content: (
        <div style={{ padding: '16px' }}>
          <EuiCodeBlock language="json" fontSize="s" paddingSize="m" isCopyable>
            {JSON.stringify(inputJson, null, 2)}
          </EuiCodeBlock>
        </div>
      ),
    },
    {
      id: 'output',
      name: (
        <span>
          <EuiIcon type="arrowUp" size="s" /> Output
        </span>
      ),
      content: (
        <div style={{ padding: '16px' }}>
          <EuiCodeBlock language="json" fontSize="s" paddingSize="m" isCopyable>
            {JSON.stringify(outputJson, null, 2)}
          </EuiCodeBlock>
        </div>
      ),
    },
    {
      id: 'evaluations',
      name: 'Evaluations',
      content: (
        <div style={{ padding: '16px' }}>
          <EuiText size="s">No evaluations available</EuiText>
        </div>
      ),
    },
    {
      id: 'attributes',
      name: 'Attributes',
      content: (
        <div style={{ padding: '16px' }}>
          <EuiText size="s">
            <dl>
              <dt>
                <strong>Trace ID:</strong>
              </dt>
              <dd>36004bfc...b29289ca</dd>
              <dt>
                <strong>Session ID:</strong>
              </dt>
              <dd>sess-b8d8b417</dd>
              <dt>
                <strong>Kind:</strong>
              </dt>
              <dd>
                <EuiBadge color="danger">LLM</EuiBadge>
              </dd>
            </dl>
          </EuiText>
        </div>
      ),
    },
    {
      id: 'annotations',
      name: 'Annotations',
      content: (
        <div style={{ padding: '16px' }}>
          <EuiText size="s">No annotations</EuiText>
        </div>
      ),
    },
  ];

  const getKindColor = (kind?: string) => {
    switch (kind) {
      case 'AGENT':
        return 'warning';
      case 'CHAIN':
        return 'secondary';
      case 'LLM':
        return 'danger';
      case 'RETRIEVE':
        return 'success';
      default:
        return 'primary';
    }
  };

  return (
    <EuiFlyout onClose={onClose} size="l" ownFocus aria-labelledby="trace-details-flyout">
      <EuiFlyoutHeader hasBorder>
        <EuiFlexGroup alignItems="center" gutterSize="s" responsive={false}>
          <EuiFlexItem grow={false}>
            <EuiButtonIcon
              iconType="arrowUp"
              aria-label="Previous trace"
              display="base"
              size="s"
              onClick={handlePrevious}
              disabled={selectedNodeIndex === 0}
            />
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiButtonIcon
              iconType="arrowDown"
              aria-label="Next trace"
              display="base"
              size="s"
              onClick={handleNext}
              disabled={selectedNodeIndex === flatNodes.length - 1}
            />
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiButtonIcon
              iconType="cross"
              aria-label="Close"
              onClick={onClose}
              display="base"
              size="s"
            />
          </EuiFlexItem>
        </EuiFlexGroup>
        <EuiSpacer size="s" />
        <EuiTitle size="s">
          <h2>
            trace_id: 36004bfc...b29289ca <EuiBadge color="hollow">Trace ID</EuiBadge>{' '}
            <EuiBadge color="hollow">SessionID: sess-b8d8b417</EuiBadge>
          </h2>
        </EuiTitle>
        <EuiSpacer size="s" />
        <EuiFlexGroup gutterSize="l">
          <EuiFlexItem grow={false}>
            <EuiText size="xs" color="subdued">
              TRACE STATUS
            </EuiText>
            <EuiHealth color="success">OK</EuiHealth>
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiText size="xs" color="subdued">
              TOTAL COST
            </EuiText>
            <EuiText size="s">--</EuiText>
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiText size="xs" color="subdued">
              START TIME
            </EuiText>
            <EuiText size="s">2/9/2026, 12:18:40 PM</EuiText>
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiText size="xs" color="subdued">
              TRACE EVALS
            </EuiText>
            <EuiText size="s">--</EuiText>
          </EuiFlexItem>
        </EuiFlexGroup>
      </EuiFlyoutHeader>

      <EuiFlyoutBody>
        <EuiTabbedContent
          tabs={tabs}
          initialSelectedTab={tabs[0]}
          onTabClick={(tab) => setSelectedTab(tab.id)}
        />
        <EuiSpacer size="m" />
        <EuiPanel paddingSize="none">
          <div style={{ borderTop: '1px solid #D3DAE6' }}>
            <div style={{ padding: '8px 16px', background: '#F5F7FA' }}>
              <EuiFlexGroup alignItems="center" gutterSize="s">
                <EuiFlexItem grow={false}>
                  <EuiBadge color={getKindColor(selectedNode.kind)}>
                    {selectedNode.kind || 'NODE'}
                  </EuiBadge>
                </EuiFlexItem>
                <EuiFlexItem>
                  <EuiText size="s">
                    <strong>{selectedNode.label}</strong>
                  </EuiText>
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                  <EuiButtonIcon iconType="copy" aria-label="Copy" size="s" />
                </EuiFlexItem>
              </EuiFlexGroup>
            </div>
            <EuiTabbedContent tabs={detailTabs} size="s" initialSelectedTab={detailTabs[0]} />
          </div>
        </EuiPanel>
      </EuiFlyoutBody>
    </EuiFlyout>
  );
};
