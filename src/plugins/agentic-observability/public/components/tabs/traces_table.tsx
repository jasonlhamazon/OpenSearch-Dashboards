/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import {
  EuiBasicTable,
  EuiBasicTableColumn,
  EuiCheckbox,
  EuiHealth,
  EuiBadge,
  EuiButtonEmpty,
  EuiText,
} from '@elastic/eui';
import { TraceDetailsFlyout } from './trace_details_flyout';

interface TraceRow {
  id: string;
  status: 'success' | 'error';
  kind: 'AGENT' | 'CHAIN' | 'LLM' | 'RETRIEVE';
  name: string;
  input: string;
  output: string;
  startTime: string;
  latency: string;
  totalTokens: number | string;
  totalCost: string;
  isExpandable?: boolean;
  isExpanded?: boolean;
  level?: number;
}

const mockTraceData: TraceRow[] = [
  {
    id: '1',
    status: 'success',
    kind: 'AGENT',
    name: 'TripAgentGraph',
    input: '{"messages":[],"tri-...',
    output: '{"response":"Here\'s...',
    startTime: '4:48:53 AM',
    latency: '5.13s',
    totalTokens: 1847,
    totalCost: '$0.0924',
    isExpandable: true,
    isExpanded: false,
    level: 0,
  },
  {
    id: '2',
    status: 'success',
    kind: 'CHAIN',
    name: 'research_agent',
    input: '{"task":"research"}',
    output: '{"result":"success"}',
    startTime: '—',
    latency: '1.57s',
    totalTokens: 157,
    totalCost: '—',
    level: 1,
  },
  {
    id: '3',
    status: 'success',
    kind: 'CHAIN',
    name: 'local_agent',
    input: '{"task":"local_info"}',
    output: '{"result":"success"}',
    startTime: '—',
    latency: '2.62s',
    totalTokens: 681,
    totalCost: '—',
    level: 1,
  },
  {
    id: '4',
    status: 'success',
    kind: 'CHAIN',
    name: 'budget_agent',
    input: '{"task":"budget"}',
    output: '{"result":"success"}',
    startTime: '—',
    latency: '5.22s',
    totalTokens: 617,
    totalCost: '—',
    level: 1,
  },
  {
    id: '5',
    status: 'success',
    kind: 'CHAIN',
    name: 'essential_info',
    input: '{"task":"essentials"}',
    output: '{"result":"success"}',
    startTime: '—',
    latency: '0.74s',
    totalTokens: 121,
    totalCost: '—',
    level: 1,
  },
  {
    id: '6',
    status: 'success',
    kind: 'CHAIN',
    name: 'research_agent',
    input: '{"messages":[],"tri-...',
    output: '{"response":"Here\'s...',
    startTime: '4:48:52 AM',
    latency: '1.63s',
    totalTokens: 423,
    totalCost: '$0.0212',
    isExpandable: true,
    isExpanded: false,
    level: 0,
  },
  {
    id: '7',
    status: 'success',
    kind: 'LLM',
    name: 'ChatOpenAI',
    input: '{"model":"gpt-4"}',
    output: '{"content":"research resu...',
    startTime: '—',
    latency: '0.82s',
    totalTokens: 157,
    totalCost: '—',
    level: 1,
  },
  {
    id: '8',
    status: 'success',
    kind: 'RETRIEVE',
    name: 'VectorStoreRetriever',
    input: '{"query":"destinations"}',
    output: '{"docs":[]}',
    startTime: '—',
    latency: '0.33s',
    totalTokens: '—',
    totalCost: '—',
    level: 1,
  },
];

export const TracesTable = () => {
  const [selectedItems, setSelectedItems] = useState<TraceRow[]>([]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [selectedTrace, setSelectedTrace] = useState<TraceRow | null>(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);

  const toggleRowExpansion = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const handleRowClick = (item: TraceRow) => {
    setSelectedTrace(item);
    setIsFlyoutOpen(true);
  };

  const closeFlyout = () => {
    setIsFlyoutOpen(false);
    setSelectedTrace(null);
  };

  const getKindColor = (kind: string) => {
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
        return 'default';
    }
  };

  const getVisibleRows = () => {
    const visible: TraceRow[] = [];
    mockTraceData.forEach((row) => {
      if (row.level === 0) {
        visible.push(row);
        if (row.isExpandable && expandedRows.has(row.id)) {
          // Add child rows
          mockTraceData
            .filter((r) => r.level === 1 && mockTraceData.indexOf(r) > mockTraceData.indexOf(row))
            .forEach((childRow, idx) => {
              if (idx < 3 || row.id === '6') {
                visible.push(childRow);
              }
            });
        }
      }
    });
    return visible;
  };

  const columns: Array<EuiBasicTableColumn<TraceRow>> = [
    {
      field: 'checkbox',
      name: '',
      width: '32px',
      render: (_: any, item: TraceRow) => (
        <EuiCheckbox
          id={`checkbox-${item.id}`}
          checked={selectedItems.includes(item)}
          onChange={(e) => {
            e.stopPropagation();
            if (e.target.checked) {
              setSelectedItems([...selectedItems, item]);
            } else {
              setSelectedItems(selectedItems.filter((i) => i.id !== item.id));
            }
          }}
        />
      ),
    },
    {
      field: 'status',
      name: 'STATUS',
      width: '80px',
      render: (status: string) => (
        <EuiHealth color={status === 'success' ? 'success' : 'danger'}>
          {status === 'success' ? '✓' : '✗'}
        </EuiHealth>
      ),
    },
    {
      field: 'kind',
      name: 'KIND',
      width: '120px',
      render: (kind: string, item: TraceRow) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {item.isExpandable && (
            <EuiButtonEmpty
              size="xs"
              iconType={expandedRows.has(item.id) ? 'arrowDown' : 'arrowRight'}
              onClick={(e) => {
                e.stopPropagation();
                toggleRowExpansion(item.id);
              }}
              style={{ minWidth: '16px', padding: 0 }}
            />
          )}
          <EuiBadge color={getKindColor(kind)}>{kind}</EuiBadge>
        </div>
      ),
    },
    {
      field: 'name',
      name: 'NAME',
      width: '200px',
      render: (name: string, item: TraceRow) => (
        <div style={{ paddingLeft: item.level ? `${item.level * 20}px` : '0' }}>
          <EuiText size="s">{name}</EuiText>
        </div>
      ),
    },
    {
      field: 'input',
      name: 'INPUT',
      width: '200px',
      render: (input: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <EuiText
            size="s"
            style={{
              maxWidth: '150px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {input}
          </EuiText>
          {input.length > 20 && (
            <EuiButtonEmpty size="xs" color="primary">
              View
            </EuiButtonEmpty>
          )}
        </div>
      ),
    },
    {
      field: 'output',
      name: 'OUTPUT',
      width: '200px',
      render: (output: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <EuiText
            size="s"
            style={{
              maxWidth: '150px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {output}
          </EuiText>
          {output.length > 20 && (
            <EuiButtonEmpty size="xs" color="primary">
              View
            </EuiButtonEmpty>
          )}
        </div>
      ),
    },
    {
      field: 'startTime',
      name: 'START TIME',
      width: '120px',
      render: (time: string) => <EuiText size="s">{time}</EuiText>,
    },
    {
      field: 'latency',
      name: 'LATENCY',
      width: '100px',
      render: (latency: string) => <EuiText size="s">{latency}</EuiText>,
    },
    {
      field: 'totalTokens',
      name: 'TOTAL TOKENS',
      width: '120px',
      render: (tokens: number | string) => <EuiText size="s">{tokens}</EuiText>,
    },
    {
      field: 'totalCost',
      name: 'TOTAL COST',
      width: '120px',
      render: (cost: string) => <EuiText size="s">{cost}</EuiText>,
    },
  ];

  return (
    <>
      <div style={{ padding: '16px' }}>
        <EuiBasicTable
          items={getVisibleRows()}
          columns={columns}
          tableLayout="auto"
          hasActions={false}
          rowProps={(item) => ({
            onClick: () => handleRowClick(item),
            style: { cursor: 'pointer' },
          })}
        />
      </div>
      {isFlyoutOpen && selectedTrace && (
        <TraceDetailsFlyout trace={selectedTrace} onClose={closeFlyout} />
      )}
    </>
  );
};
