import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';
import reglas from '../../../data/asesor/reglas.json';
import { buscar, type Regla } from '../../../lib/asesor/buscar';

// Solo para usuarios registrados: el token de la sesión de Supabase se valida contra Supabase Auth.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido.' });
  const token = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!token || !url || !clave) return res.status(401).json({ error: 'Inicie sesión para consultar la normativa.' });
  const { data, error } = await createClient(url, clave, { auth: { persistSession: false } }).auth.getUser(token);
  if (error || !data.user) return res.status(401).json({ error: 'Su sesión expiró. Vuelva a ingresar.' });
  const q = String(req.query.q ?? '').slice(0, 300);
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(200).json({ resultados: buscar(reglas as Regla[], q) });
}
