'use client';

import React, { useState, useEffect } from 'react';
import { QueryLog } from '@/types';
import {
  Database,
  Terminal,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Code2,
  Table,
  Layers,
  Sparkles,
  RefreshCw,
  GitBranch,
} from 'lucide-react';

interface SqlInspectorViewProps {
  queryLogs: QueryLog[];
  onRefreshLogs: () => void;
  onResetDatabase: () => Promise<void>;
  dbProvider: string;
}

export default function SqlInspectorView({
  queryLogs,
  onRefreshLogs,
  onResetDatabase,
  dbProvider,
}: SqlInspectorViewProps) {
  const [subTab, setSubTab] = useState<'logs' | 'runner' | 'erd'>('logs');
  const [customSql, setCustomSql] = useState<string>(
    `SELECT p.product_id, p.name, p.price, p.stock_quantity, c.category_name,
       CASE 
         WHEN p.stock_quantity = 0 THEN 'Out of Stock'
         WHEN p.stock_quantity <= p.low_stock_threshold THEN 'Low Stock'
         ELSE 'In Stock'
       END AS stock_status
FROM products p
JOIN categories c ON p.category_id = c.category_id
ORDER BY p.stock_quantity ASC;`
  );
  const [queryResult, setQueryResult] = useState<{
    columns: string[];
    rows: Record<string, unknown>[];
    rowCount: number;
    durationMs: number;
  } | null>(null);
  const [runningQuery, setRunningQuery] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const predefinedQueries = [
    {
      title: 'Top Revenue by Category',
      sql: `SELECT c.category_name, 
       COUNT(DISTINCT p.product_id) AS total_products,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total_revenue
FROM categories c
JOIN products p ON c.category_id = p.category_id
LEFT JOIN order_items oi ON p.product_id = oi.product_id
GROUP BY c.category_id, c.category_name
ORDER BY total_revenue DESC;`,
    },
    {
      title: 'Stock Valuation by Product',
      sql: `SELECT p.product_id, p.name, p.sku, p.price, p.stock_quantity,
       (p.price * p.stock_quantity) AS inventory_valuation,
       c.category_name
FROM products p
JOIN categories c ON p.category_id = c.category_id
ORDER BY inventory_valuation DESC;`,
    },
    {
      title: 'Low Stock Critical Alert',
      sql: `SELECT p.product_id, p.name, p.stock_quantity, p.low_stock_threshold,
       c.category_name
FROM products p
JOIN categories c ON p.category_id = c.category_id
WHERE p.stock_quantity <= p.low_stock_threshold
ORDER BY p.stock_quantity ASC;`,
    },
    {
      title: 'Recent Inventory Audit Logs',
      sql: `SELECT it.transaction_id, p.name AS product_name, it.transaction_type,
       it.quantity, it.notes, it.transaction_date
FROM inventory_transactions it
JOIN products p ON it.product_id = p.product_id
ORDER BY it.transaction_date DESC
LIMIT 20;`,
    },
    {
      title: 'Orders with Items Count & Total',
      sql: `SELECT o.order_id, o.customer_name, o.order_status, o.total_amount,
       COUNT(oi.item_id) AS line_items_count,
       SUM(oi.quantity) AS total_units_ordered
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY o.order_id, o.customer_name, o.order_status, o.total_amount
ORDER BY o.order_date DESC;`,
    },
  ];

  const handleExecuteSql = async () => {
    if (!customSql.trim()) return;
    setRunningQuery(true);
    setQueryError(null);

    try {
      const res = await fetch('/api/sql/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql: customSql }),
      });

      const data = await res.json();

      if (!data.success) {
        setQueryError(data.error || 'SQL Execution failed');
        setQueryResult(null);
      } else {
        setQueryResult({
          columns: data.columns,
          rows: data.rows,
          rowCount: data.rowCount,
          durationMs: data.durationMs,
        });
        onRefreshLogs();
      }
    } catch {
      setQueryError('Network error connecting to SQL Runner API');
    } finally {
      setRunningQuery(false);
    }
  };

  const handleReset = async () => {
    if (
      !confirm(
        'Are you sure you want to reset and re-seed the PostgreSQL database? All existing data will be refreshed with realistic lab proposal seed data.'
      )
    )
      return;

    setResetting(true);
    try {
      await onResetDatabase();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 4000);
    } finally {
      setResetting(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Top Academic & Database Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/70 via-slate-900 to-violet-950/70 border border-indigo-500/30 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Database className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">
                Advance Database Management System Lab V14
              </h2>
              <p className="text-xs text-indigo-200">
                Live SQL Query Inspector, Custom Query Runner & Relational Schema
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Instructor: <strong className="text-white">Sir Abdullah Fiaz</strong> • Student:{' '}
            <strong className="text-white">Muhammad Safiullah</strong> (Roll No: F2023266820)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            disabled={resetting}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
            <span>{resetting ? 'Resetting DB...' : 'Reset & Re-Seed Database'}</span>
          </button>
        </div>
      </div>

      {resetSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-800 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>PostgreSQL database successfully dropped, recreated, and populated with rich sample data!</span>
        </div>
      )}

      {/* Sub-tab Navigation */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab('logs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'logs'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Live Query Log ({queryLogs.length})</span>
          </button>

          <button
            onClick={() => setSubTab('runner')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'runner'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Interactive SQL Runner</span>
          </button>

          <button
            onClick={() => setSubTab('erd')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'erd'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>Data Model & ER Diagram</span>
          </button>
        </div>

        {subTab === 'logs' && (
          <button
            onClick={onRefreshLogs}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Log</span>
          </button>
        )}
      </div>

      {/* TAB 1: Live Query Log */}
      {subTab === 'logs' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 text-xs text-slate-300 space-y-1">
            <span className="font-bold text-white block">
              Real-time PostgreSQL Execution Stream
            </span>
            <p className="text-slate-400">
              Every action performed in the app (creating a product, adjusting stock, placing an
              order, or updating order status) executes explicit parameterized SQL queries. The log
              below captures live execution durations and query parameters.
            </p>
          </div>

          <div className="space-y-3">
            {queryLogs.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 bg-slate-900/20 rounded-2xl border border-slate-800">
                No queries logged yet. Perform an action in the app to see live queries!
              </div>
            ) : (
              queryLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 space-y-2.5 font-mono text-xs overflow-hidden"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${
                          log.success
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}
                      >
                        {log.success ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        {log.success ? 'SUCCESS' : 'ERROR'}
                      </span>
                      <span className="text-indigo-400 font-bold">{log.durationMs} ms</span>
                      <span>•</span>
                      <span>{log.source}</span>
                      {log.rowCount !== undefined && (
                        <>
                          <span>•</span>
                          <span>{log.rowCount} rows</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                      <button
                        onClick={() => copyToClipboard(log.sql, log.id)}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition"
                        title="Copy SQL Query"
                      >
                        {copiedId === log.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <pre className="p-3 bg-slate-950 rounded-xl text-slate-200 overflow-x-auto text-[11px] leading-relaxed border border-slate-800/80">
                    {log.sql}
                  </pre>

                  {log.params && log.params.length > 0 && (
                    <div className="text-[11px] text-slate-400 pt-1 flex items-center gap-2 overflow-x-auto">
                      <span className="font-bold text-slate-500">Parameters:</span>
                      <span className="text-indigo-300 font-mono">
                        {JSON.stringify(log.params)}
                      </span>
                    </div>
                  )}

                  {log.error && (
                    <div className="text-rose-400 text-xs pt-1 font-sans">
                      <strong>Error:</strong> {log.error}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Interactive SQL Runner */}
      {subTab === 'runner' && (
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">
                Pre-built Advance DBMS Lab Queries
              </span>
              <span className="text-[11px] text-slate-400">Click any query template to load</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {predefinedQueries.map((pq, idx) => (
                <button
                  key={idx}
                  onClick={() => setCustomSql(pq.sql)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-950 border border-slate-800 hover:border-indigo-800 text-slate-300 hover:text-indigo-300 text-xs font-semibold transition"
                >
                  {pq.title}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                SQL Query Editor
              </span>
              <span className="text-[11px] text-indigo-400 font-mono">PostgreSQL 16 syntax</span>
            </div>

            <textarea
              rows={6}
              value={customSql}
              onChange={(e) => setCustomSql(e.target.value)}
              placeholder="Write any SELECT, INSERT, UPDATE, or JOIN query..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed shadow-inner"
            />

            <div className="flex justify-end">
              <button
                onClick={handleExecuteSql}
                disabled={runningQuery}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 transition disabled:opacity-60"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>{runningQuery ? 'Running Query...' : 'Execute SQL Query'}</span>
              </button>
            </div>
          </div>

          {/* Error Message */}
          {queryError && (
            <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-800 text-xs text-rose-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{queryError}</span>
            </div>
          )}

          {/* Query Results Table */}
          {queryResult && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Table className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-white">
                    Query Result: {queryResult.rowCount} row(s) returned
                  </span>
                </div>
                <span className="font-mono text-indigo-400">
                  Execution time: {queryResult.durationMs} ms
                </span>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800 sticky top-0 font-semibold font-mono">
                      <tr>
                        {queryResult.columns.map((col) => (
                          <th key={col} className="py-2.5 px-3">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
                      {queryResult.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-800/30 transition">
                          {queryResult.columns.map((col) => (
                            <td key={col} className="py-2.5 px-3 max-w-xs truncate">
                              {row[col] === null ? (
                                <span className="text-slate-600 italic">NULL</span>
                              ) : (
                                String(row[col])
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Relational Data Model & ERD */}
      {subTab === 'erd' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 text-xs text-slate-300 space-y-1">
            <span className="font-bold text-white block">
              Step 2: Design Data Model (from Lab Proposal)
            </span>
            <p className="text-slate-400">
              Below are the 6 tables and 5 relational cardinality constraints specified in Muhammad
              Safiullah&apos;s project proposal for the E-Commerce Inventory and Stock Management System.
            </p>
          </div>

          {/* Relationships List */}
          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-900/40 space-y-2 text-xs">
            <span className="font-bold text-indigo-300 uppercase tracking-wider block text-[11px]">
              Cardinality & Foreign Key Relationships:
            </span>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 list-disc list-inside">
              <li>
                <strong>One User can place many Orders (1:M)</strong>:{' '}
                <code className="text-indigo-400 font-mono">orders.user_id → users.user_id</code>
              </li>
              <li>
                <strong>One Category can contain many Products (1:M)</strong>:{' '}
                <code className="text-indigo-400 font-mono">products.category_id → categories.category_id</code>
              </li>
              <li>
                <strong>One Order can contain many Order Items (1:M)</strong>:{' '}
                <code className="text-indigo-400 font-mono">order_items.order_id → orders.order_id</code>
              </li>
              <li>
                <strong>One Product can appear in many Order Items (1:M)</strong>:{' '}
                <code className="text-indigo-400 font-mono">order_items.product_id → products.product_id</code>
              </li>
              <li>
                <strong>One Product can have many Inventory Transactions (1:M)</strong>:{' '}
                <code className="text-indigo-400 font-mono">inventory_transactions.product_id → products.product_id</code>
              </li>
            </ul>
          </div>

          {/* Tables Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Users */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm font-mono">1. Users</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                  Table
                </span>
              </div>
              <ul className="space-y-1.5 text-xs font-mono">
                <li className="text-indigo-400 font-bold flex justify-between">
                  <span>user_id [PK]</span>
                  <span className="text-slate-500 font-normal">SERIAL</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>name</span>
                  <span className="text-slate-500">VARCHAR(100)</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>email</span>
                  <span className="text-slate-500">VARCHAR(100) UNIQUE</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>password</span>
                  <span className="text-slate-500">VARCHAR(255)</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>role</span>
                  <span className="text-slate-500">CHECK (role IN ...)</span>
                </li>
              </ul>
            </div>

            {/* 2. Categories */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm font-mono">2. Categories</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                  Table
                </span>
              </div>
              <ul className="space-y-1.5 text-xs font-mono">
                <li className="text-indigo-400 font-bold flex justify-between">
                  <span>category_id [PK]</span>
                  <span className="text-slate-500 font-normal">SERIAL</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>category_name</span>
                  <span className="text-slate-500">VARCHAR(100) UNIQUE</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>description</span>
                  <span className="text-slate-500">TEXT</span>
                </li>
              </ul>
            </div>

            {/* 3. Products */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm font-mono">3. Products</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                  Table
                </span>
              </div>
              <ul className="space-y-1.5 text-xs font-mono">
                <li className="text-indigo-400 font-bold flex justify-between">
                  <span>product_id [PK]</span>
                  <span className="text-slate-500 font-normal">SERIAL</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>name</span>
                  <span className="text-slate-500">VARCHAR(150)</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>description</span>
                  <span className="text-slate-500">TEXT</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>price</span>
                  <span className="text-slate-500">NUMERIC(10,2)</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>stock_quantity</span>
                  <span className="text-slate-500">INTEGER</span>
                </li>
                <li className="text-amber-400 font-bold flex justify-between">
                  <span>category_id [FK]</span>
                  <span className="text-slate-500 font-normal">REFERENCES categories</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>sku</span>
                  <span className="text-slate-500">VARCHAR(50) UNIQUE</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>low_stock_threshold</span>
                  <span className="text-slate-500">INTEGER</span>
                </li>
              </ul>
            </div>

            {/* 4. Orders */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm font-mono">4. Orders</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                  Table
                </span>
              </div>
              <ul className="space-y-1.5 text-xs font-mono">
                <li className="text-indigo-400 font-bold flex justify-between">
                  <span>order_id [PK]</span>
                  <span className="text-slate-500 font-normal">SERIAL</span>
                </li>
                <li className="text-amber-400 font-bold flex justify-between">
                  <span>user_id [FK]</span>
                  <span className="text-slate-500 font-normal">REFERENCES users</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>total_amount</span>
                  <span className="text-slate-500">NUMERIC(10,2)</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>order_status</span>
                  <span className="text-slate-500">VARCHAR(30)</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>order_date</span>
                  <span className="text-slate-500">TIMESTAMP</span>
                </li>
              </ul>
            </div>

            {/* 5. Order_Items */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm font-mono">5. Order_Items</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                  Table
                </span>
              </div>
              <ul className="space-y-1.5 text-xs font-mono">
                <li className="text-indigo-400 font-bold flex justify-between">
                  <span>item_id [PK]</span>
                  <span className="text-slate-500 font-normal">SERIAL</span>
                </li>
                <li className="text-amber-400 font-bold flex justify-between">
                  <span>order_id [FK]</span>
                  <span className="text-slate-500 font-normal">REFERENCES orders</span>
                </li>
                <li className="text-amber-400 font-bold flex justify-between">
                  <span>product_id [FK]</span>
                  <span className="text-slate-500 font-normal">REFERENCES products</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>quantity</span>
                  <span className="text-slate-500">INTEGER</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>unit_price</span>
                  <span className="text-slate-500">NUMERIC(10,2)</span>
                </li>
              </ul>
            </div>

            {/* 6. Inventory_Transactions */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm font-mono">
                  6. Inventory_Transactions
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                  Table
                </span>
              </div>
              <ul className="space-y-1.5 text-xs font-mono">
                <li className="text-indigo-400 font-bold flex justify-between">
                  <span>transaction_id [PK]</span>
                  <span className="text-slate-500 font-normal">SERIAL</span>
                </li>
                <li className="text-amber-400 font-bold flex justify-between">
                  <span>product_id [FK]</span>
                  <span className="text-slate-500 font-normal">REFERENCES products</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>transaction_type</span>
                  <span className="text-slate-500">CHECK (type IN ...)</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>quantity</span>
                  <span className="text-slate-500">INTEGER</span>
                </li>
                <li className="flex justify-between text-slate-300">
                  <span>transaction_date</span>
                  <span className="text-slate-500">TIMESTAMP</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
