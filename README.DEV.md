# 开发说明

## 项目结构

- app 主体应用代码
  - lib
    - supabase.ts 后端数据库配置
  - v1 智能体业务的代码
    - api 后端接口
    - components 业务级组件，主要是将页面逻辑抽离开，以尽量地避免代码过长和逻辑杂糅
      - generation 题目生成的渲染组件
      - toolcall 工具调用的处理组件
    - config 常量的一些配置等
    - model LLM 集中配置
    - prompts LLM 提示词
    - store 前端IndexDB数据库调用封装，使用plimit保证串行安全
    - tools LLM 工具调用配置
    - types 共享数据结构定义
    - utils 业务级别的函数工具
      - file.ts 文件上传 hooks
    - layout.ts 智能体页面布局配置
    - page.ts 智能体对话页面
  - globals.css 全局 css 配置
  - layout.tsx 首页布局配置
  - page.tsx 首页
- utils 项目级的通用工具
- lib 项目级的外部依赖设置
- components 项目级的通用组件，比如对话框，按钮等

## 项目主要依赖

- LLM工具库:[ai-sdk](https://ai-sdk.dev/docs/foundations/agents)
- 样式: pure css,[tailwindcss v4](https://tailwindcss.com/docs/styling-with-utility-classes)
- 自定义组件: [shadcn默认组件设计](https://ui.shadcn.com/docs/components)