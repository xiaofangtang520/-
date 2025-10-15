module.exports = {
  apps: [
    // 登录模块前端
    {
      name: 'login-frontend',
      script: './src/features/login/loginStart.js',
      env: {
        NODE_ENV: 'production',
        VITE_BASE_URL: '/login/',
        PM2_USAGE: 'true',
        ELECTRON_RUN_AS_NODE: '1',
        CHILD_PROCESS_SILENT: '1'
      },
      cwd: '.',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: "./logs/login-frontend.log",
      error_file: "./logs/login-frontend-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      instances: 1,
      exec_mode: "fork",
      // Windows环境特定配置
      windowsHide: true,
      detached: false,
      wait_ready: true
    },
    // 登录模块后端
    {
      name: 'login-backend',
      script: './server/src/features/login/standalone.js',
      env: {
        NODE_ENV: 'production',
        LOGIN_PORT: '3001',
        JWT_SECRET: 'login-service-secret-key',
        TOKEN_EXPIRE: '24h',
        // 数据库配置
        LOGIN_DB_HOST: '127.0.0.1',
        LOGIN_DB_PORT: '3308',
        LOGIN_DB_USER: 'root',
        LOGIN_DB_PASSWORD: 'password',
        LOGIN_DB_NAME: 'invitation_platform'
      },
      cwd: '.',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: "./server/logs/login-backend.log",
      error_file: "./server/logs/login-backend-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      instances: 1,
      exec_mode: "fork",
      // Windows环境特定配置
      windowsHide: true,
      detached: false,
      wait_ready: true
    },
    // 仪表盘模块前端
    {
      name: 'dash-frontend',
      script: './src/features/dash/dashStart.js',
      env: {
        NODE_ENV: 'production',
        VITE_BASE_URL: '/dashboard/',
        VITE_FEATURE_MODULE: 'dash',
        VITE_CONFIG_PATH: './src/features/dash/dashViteConfig.ts',
        PM2_USAGE: 'true',
        ELECTRON_RUN_AS_NODE: '1',
        CHILD_PROCESS_SILENT: '1'
      },
      cwd: '.',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: "./logs/dash-frontend.log",
      error_file: "./logs/dash-frontend-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      instances: 1,
      exec_mode: "fork",
      // Windows环境特定配置
      windowsHide: true,
      detached: false,
      wait_ready: true
    },
    // 应用管理模块前端
    {
      name: 'appMgt-frontend',
      script: './src/features/appMgt/appMgtStart.js',
      env: {
        NODE_ENV: 'production',
        VITE_BASE_URL: '/appMgt/',
        VITE_FEATURE_MODULE: 'appMgt',
        PM2_USAGE: 'true',
        ELECTRON_RUN_AS_NODE: '1',
        CHILD_PROCESS_SILENT: '1'
      },
      cwd: '.',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: "./logs/appMgt-frontend.log",
      error_file: "./logs/appMgt-frontend-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      instances: 1,
      exec_mode: "fork",
      windowsHide: true,
      detached: false,
      wait_ready: true
    },
    // 应用市场模块前端
    {
      name: 'appMkt-frontend',
      script: './src/features/appMkt/appMktStart.js',
      env: {
        NODE_ENV: 'production',
        VITE_BASE_URL: '/appMkt/',
        VITE_FEATURE_MODULE: 'appMkt',
        PM2_USAGE: 'true',
        ELECTRON_RUN_AS_NODE: '1',
        CHILD_PROCESS_SILENT: '1'
      },
      cwd: '.',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: "./logs/appMkt-frontend.log",
      error_file: "./logs/appMkt-frontend-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      instances: 1,
      exec_mode: "fork",
      windowsHide: true,
      detached: false,
      wait_ready: true
    },
    // 应用市场模块后端
    {
      name: 'appMkt-backend',
      script: './server/src/features/appMkt/standalone.js',
      env: {
        NODE_ENV: 'production',
        APPMKT_PORT: '3011'
      },
      cwd: '.',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: "./server/logs/appMkt-backend.log",
      error_file: "./server/logs/appMkt-backend-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      instances: 1,
      exec_mode: "fork",
      windowsHide: true,
      detached: false,
      wait_ready: true
    },
    // 应用管理模块后端
    {
      name: 'admApp-backend',
      script: './server/src/features/admApp/admAppStandalone.js',
      env: {
        NODE_ENV: 'production',
        ADMAPP_PORT: '3010',
        // 使用与其他模块相同的数据库配置
        LOGIN_DB_HOST: '127.0.0.1',
        LOGIN_DB_PORT: '3308',
        LOGIN_DB_USER: 'root',
        LOGIN_DB_PASSWORD: 'password',
        LOGIN_DB_NAME: 'invitation_platform'
      },
      cwd: '.',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: "./server/logs/admApp-backend.log",
      error_file: "./server/logs/admApp-backend-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      instances: 1,
      exec_mode: "fork",
      // Windows环境特定配置
      windowsHide: true,
      detached: false,
      wait_ready: true
    },

    {
      name: 'admDash-frontend',
      script: './src/features/admDash/admDashStart.js',
      env: {
        NODE_ENV: 'production',
        VITE_BASE_URL: '/admDash/',
        VITE_FEATURE_MODULE: 'admDash',
        PM2_USAGE: 'true',
        ELECTRON_RUN_AS_NODE: '1',
        CHILD_PROCESS_SILENT: '1'
      },
      cwd: '.',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: "./logs/admDash-frontend.log",
      error_file: "./logs/admDash-frontend-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      instances: 1,
      exec_mode: "fork",
      // Windows环境特定配置
      windowsHide: true,
      detached: false,
      wait_ready: true
    }
  ]
}; 