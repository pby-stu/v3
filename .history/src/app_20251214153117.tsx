import { AuthProvider } from 'miaoda-auth-taro'
import type React from 'react'
import type { PropsWithChildren } from 'react'
import { createClient } from '@supabase/supabase-js'

// 从环境变量中获取 Supabase 配置信息
const supabaseUrl = process.env.TARO_APP_SUPABASE_URL!;
const supabaseKey = process.env.TARO_APP_SUPABASE_ANON_KEY!;

// 初始化 Supabase 客户端
const supabase = createClient(supabaseUrl, supabaseKey);

import { useTabBarPageClass } from '@/hooks/useTabBarPageClass'

import './app.scss'

const App: React.FC = ({ children }: PropsWithChildren<unknown>) => {
  useTabBarPageClass()

  return <AuthProvider client={supabase}>{children}</AuthProvider>
}

export default App
