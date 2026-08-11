import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getDB, saveDB } from '../services/db';
import type { Database } from 'sql.js';

interface DbContextType {
  isDbReady: boolean;
  dbVersion: number;
  execQuery: <T = any>(sql: string, params?: any[]) => T[];
  runStmt: (sql: string, params?: any[]) => Promise<void>;
  refreshDb: () => void;
}

const DbContext = createContext<DbContextType | null>(null);

export const DbProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDbReady, setIsDbReady] = useState(false);
  const [dbInstance, setDbInstance] = useState<Database | null>(null);
  const [dbVersion, setDbVersion] = useState(0);

  useEffect(() => {
    let isMounted = true;
    getDB()
      .then((db) => {
        if (isMounted) {
          setDbInstance(db);
          setIsDbReady(true);
        }
      })
      .catch((err) => {
        console.error('Failed to initialize SQLite database:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const refreshDb = useCallback(() => {
    setDbVersion((prev) => prev + 1);
  }, []);

  const execQuery = useCallback(
    <T = any,>(sql: string, params: any[] = []): T[] => {
      if (!dbInstance) return [];
      try {
        const stmt = dbInstance.prepare(sql);
        if (params.length > 0) {
          stmt.bind(params);
        }
        const results: T[] = [];
        while (stmt.step()) {
          results.push(stmt.getAsObject() as T);
        }
        stmt.free();
        return results;
      } catch (err) {
        console.error('SQLite execQuery error:', err, sql, params);
        return [];
      }
    },
    [dbInstance]
  );

  const runStmt = useCallback(
    async (sql: string, params: any[] = []): Promise<void> => {
      if (!dbInstance) return;
      try {
        dbInstance.run(sql, params);
        await saveDB();
        refreshDb();
      } catch (err) {
        console.error('SQLite runStmt error:', err, sql, params);
        throw err;
      }
    },
    [dbInstance, refreshDb]
  );

  return (
    <DbContext.Provider
      value={{
        isDbReady,
        dbVersion,
        execQuery,
        runStmt,
        refreshDb,
      }}
    >
      {children}
    </DbContext.Provider>
  );
};

export function useDb(): DbContextType {
  const context = useContext(DbContext);
  if (!context) {
    throw new Error('useDb must be used within a DbProvider');
  }
  return context;
}
