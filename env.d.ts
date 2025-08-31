declare namespace NodeJS {
    interface ProcessEnv {
        IMAGE_LLM_PROVIDER_APIKEY: string
        IMAGE_LLM_PROVIDER_BASEURL: string
        PLANNER_LLM_PROVIDER_APIKEY: string
        PLANNER_LLM_PROVIDER_BASEURL: string
        EXECUTOR_LLM_PROVIDER_APIKEY: string
        EXECUTOR_LLM_PROVIDER_BASEURL: string

        TEST_LLM_PROVIDER_APIKEY: string
        TEST_LLM_PROVIDER_BASEURL: string

        MARKITDOWN_ENDPOINT: string
        MINERU_ENDPOINT: string

        SPEED_TEST: string

        NEXT_PUBLIC_SUPABASE_URL: string
        NEXT_PUBLIC_SUPABASE_ANON_KEY: string

        RPM: string
        MAX_PRALLEL: string
    }
}
declare module 'cytoscape-cose-bilkent';