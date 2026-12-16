'use client';

import { useSyncExternalStore } from 'react';
import type { TechCategory } from '@/data/techStack';

export type BenchTarget = 'all' | 'web' | 'mobile' | 'server';

export interface BenchSpec {
  badge: string;
  command: string;
  target: BenchTarget;
  portLabel: string;
}

export const CATEGORY_SPECS: Record<TechCategory, BenchSpec> = {
  all: {
    badge: 'FULL-STACK · ALL NODES',
    command: 'pnpm turbo build --all',
    target: 'all',
    portLabel: '3 nodes online · 29 tools',
  },
  frontend: {
    badge: 'FRONTEND & WEBGL 3D',
    command: 'next build --app-router',
    target: 'web',
    portLabel: 'workstation · 60fps ssr',
  },
  mobile: {
    badge: 'MOBILE CORE · IOS/AND',
    command: 'flutter run --release',
    target: 'mobile',
    portLabel: 'usb-c adb · arm64 dock',
  },
  backend: {
    badge: 'BACKEND & ENTERPRISE',
    command: 'artisan queue:work --daemon',
    target: 'server',
    portLabel: 'blade-01 · rest & graphql',
  },
  database: {
    badge: 'RELATIONAL & REALTIME',
    command: 'psql -d prod_erp -c "VACUUM"',
    target: 'server',
    portLabel: 'nvme raid · pg16 + mssql',
  },
  platform: {
    badge: 'COMMERCE & HEADLESS',
    command: 'shopify app deploy --force',
    target: 'web',
    portLabel: 'liquid os2.0 · wix velo',
  },
  tools: {
    badge: 'LINUX CLI & CLOUD OPS',
    command: 'docker compose up -d --build',
    target: 'server',
    portLabel: 'debian kernel · ci/cd ok',
  },
};

export const TECH_COMMANDS: Record<string, BenchSpec> = {
  'Next.js': { badge: 'NEXT.JS 14 · APP ROUTER', command: 'next build --experimental', target: 'web', portLabel: 'rsc stream · edge ready' },
  React: { badge: 'REACT 18 · CONCURRENT', command: 'vitest run ui-components', target: 'web', portLabel: 'hydration 0 errors' },
  TypeScript: { badge: 'TYPESCRIPT 5 · STRICT', command: 'tsc --noEmit --strict', target: 'web', portLabel: '0 type errors · clean' },
  'Tailwind CSS': { badge: 'TAILWIND · DESIGN TOKENS', command: ' tailwindcss -i globals.css', target: 'web', portLabel: 'jit purged · 14kb css' },
  'Three.js / R3F': { badge: 'THREE.JS · WEBGL SHADER', command: 'r3f compile glsl-pipeline', target: 'web', portLabel: 'gpu instanced · dpr 2' },
  'JavaScript (ES6+)': { badge: 'ESNEXT · V8 RUNTIME', command: 'node --watch worker.mjs', target: 'web', portLabel: 'async event loop' },
  Flutter: { badge: 'FLUTTER · BLOC & GETX', command: 'flutter build ipa --release', target: 'mobile', portLabel: 'impeller 120hz · ios/and' },
  Dart: { badge: 'DART 3 · AOT NATIVE', command: 'dart compile exe sync.dart', target: 'mobile', portLabel: 'sound null-safety' },
  'React Native': { badge: 'REACT NATIVE · HERMES', command: 'npx react-native run-android', target: 'mobile', portLabel: 'triwarna & rkm apps' },
  Kotlin: { badge: 'KOTLIN · ANDROID SDK', command: './gradlew assembleRelease', target: 'mobile', portLabel: 'native apk · bosbis' },
  'Swift / SwiftUI': { badge: 'SWIFTUI · APPLE SILICON', command: 'xcodebuild -scheme AppProd', target: 'mobile', portLabel: 'metal view · ios 18' },
  'Android SDK': { badge: 'ANDROID · ADB BRIDGE', command: 'adb install -r app-prod.apk', target: 'mobile', portLabel: 'usb-c handset linked' },
  Laravel: { badge: 'LARAVEL · ERP & HRIS', command: 'php artisan migrate --force', target: 'server', portLabel: 'payroll +30% faster' },
  'Node.js': { badge: 'NODE.JS 24 · SERVICES', command: 'pm2 reload api-cluster', target: 'server', portLabel: 'zero-downtime reload' },
  'PHP 8+': { badge: 'PHP 8.3 · JIT ENGINE', command: 'composer install --no-dev', target: 'server', portLabel: 'opcache warm · fpm' },
  Python: { badge: 'PYTHON · BIOMETRIC CV', command: 'uvicorn face_verify:app', target: 'server', portLabel: 'hris attendance model' },
  'RESTful APIs': { badge: 'OPENAPI 3.1 · REST', command: 'curl -I api.husni.dev/health', target: 'server', portLabel: '200 ok · 18ms p95' },
  GraphQL: { badge: 'GRAPHQL · TYPED SCHEMA', command: 'graphql-codegen --check', target: 'server', portLabel: 'federated resolvers' },
  PostgreSQL: { badge: 'POSTGRESQL · JSONB', command: 'pg_isready -h sg-primary', target: 'server', portLabel: 'accepting connections' },
  'MS SQL Server': { badge: 'MS SQL · RETAIL POS', command: 'sqlcmd -Q "EXEC sp_SyncPOS"', target: 'server', portLabel: 'multi-branch erp sync' },
  MySQL: { badge: 'MYSQL 8 · INNODB', command: 'mysqldump --single-tx wms', target: 'server', portLabel: 'warehouse & courier db' },
  Firebase: { badge: 'FIREBASE · FCM & AUTH', command: 'firebase deploy --only rules', target: 'mobile', portLabel: 'push tokens synced' },
  MongoDB: { badge: 'MONGODB · AGGREGATION', command: 'mongosh --eval "db.stats()"', target: 'server', portLabel: 'replica set healthy' },
  'Shopify Liquid': { badge: 'SHOPIFY OS 2.0 · LIQUID', command: 'shopify theme push --live', target: 'web', portLabel: 'cartivern & shopify stores' },
  'Wix Studio Velo': { badge: 'WIX STUDIO · VELO JS', command: 'wix publish --approve-all', target: 'web', portLabel: 'jiang edu booking live' },
  'Linux Headless CLI': { badge: 'LINUX KERNEL · CLI OPS', command: 'uname -r && uptime -p', target: 'server', portLabel: 'systemd · ssh hardened' },
  Docker: { badge: 'DOCKER · MULTI-STAGE', command: 'docker buildx build --push .', target: 'server', portLabel: 'alpine image · 42mb' },
  'Git & GitHub': { badge: 'GIT · 3,766+ COMMITS', command: 'git push origin main --tags', target: 'all', portLabel: '27+ public repos clean' },
  Vercel: { badge: 'VERCEL · EDGE NETWORK', command: 'vercel deploy --prebuilt', target: 'web', portLabel: 'sin1 region · 99.99%' },
  'Google Cloud': { badge: 'GOOGLE CLOUD · IAM/RUN', command: 'gcloud run services list', target: 'server', portLabel: 'asia-southeast1 active' },
  Figma: { badge: 'FIGMA · SYSTEM TOKENS', command: 'tokens-studio sync --pull', target: 'web', portLabel: 'grid & typography spec' },
  'Postman & Jira': { badge: 'API CONTRACTS & SPRINT', command: 'newman run e2e-suite.json', target: 'server', portLabel: '48 assertions passed' },
  'Agile / Scrum': { badge: 'REMOTE SPRINT · SG/ID', command: 'gh pr merge --squash --auto', target: 'all', portLabel: 'ci green · deployed' },
};

export interface WorkstationState {
  category: TechCategory;
  techName: string | null;
  spec: BenchSpec;
  seq: number;
}

let state: WorkstationState = {
  category: 'all',
  techName: null,
  spec: CATEGORY_SPECS.all,
  seq: 0,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function setBenchCategory(category: TechCategory) {
  state = {
    category,
    techName: null,
    spec: CATEGORY_SPECS[category],
    seq: state.seq + 1,
  };
  emit();
}

export function triggerBenchTech(techName: string, currentCategory: TechCategory) {
  const spec = TECH_COMMANDS[techName] ?? CATEGORY_SPECS[currentCategory];
  state = {
    category: currentCategory,
    techName,
    spec,
    seq: state.seq + 1,
  };
  emit();
}

export function getBenchState() {
  return state;
}

export function subscribeBench(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const SERVER_SNAPSHOT: WorkstationState = {
  category: 'all',
  techName: null,
  spec: CATEGORY_SPECS.all,
  seq: 0,
};

export function useWorkstationState() {
  return useSyncExternalStore(subscribeBench, getBenchState, () => SERVER_SNAPSHOT);
}
