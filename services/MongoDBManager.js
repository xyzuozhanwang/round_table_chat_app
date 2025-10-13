const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

class MongoDBManager {
  constructor() {
    this.projectDir = path.dirname(__dirname);
    this.mongoPath = path.join(this.projectDir, 'mongodb-macos-x86_64-7.0.4', 'bin', 'mongod');
    this.dataPath = path.join(require('os').homedir(), 'mongodb', 'data');
    this.logPath = path.join(require('os').homedir(), 'mongodb', 'log', 'mongod.log');
    this.lockFile = path.join(this.dataPath, 'mongod.lock');
  }

  // 检查 MongoDB 是否正在运行
  async isRunning() {
    return new Promise((resolve) => {
      exec('pgrep mongod', (error, stdout) => {
        if (error) {
          resolve(false);
        } else {
          resolve(stdout.trim().length > 0);
        }
      });
    });
  }

  // 检查端口是否可用
  async isPortReady() {
    return new Promise((resolve) => {
      exec('nc -z localhost 27017', (error) => {
        resolve(!error);
      });
    });
  }

  // 创建必要目录
  ensureDirectories() {
    const dirs = [
      path.dirname(this.dataPath),
      this.dataPath,
      path.dirname(this.logPath)
    ];

    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 创建目录: ${dir}`);
      }
    });
  }

  // 清理锁文件
  cleanupLockFile() {
    if (fs.existsSync(this.lockFile)) {
      fs.unlinkSync(this.lockFile);
      console.log('🔧 清理 MongoDB 锁文件');
    }
  }

  // 启动 MongoDB
  async start() {
    console.log('🚀 启动 MongoDB 管理器...');

    // 检查是否已经运行
    if (await this.isRunning()) {
      console.log('✅ MongoDB 已在运行');
      if (await this.isPortReady()) {
        console.log('✅ MongoDB 端口就绪');
        return true;
      }
    }

    // 确保目录存在
    this.ensureDirectories();

    // 清理锁文件
    this.cleanupLockFile();

    console.log('🔄 启动 MongoDB...');

    return new Promise((resolve, reject) => {
      const args = [
        '--dbpath', this.dataPath,
        '--logpath', this.logPath,
        '--port', '27017',
        '--bind_ip', '127.0.0.1',
        '--fork',
        '--logappend'
      ];

      const mongoProcess = spawn(this.mongoPath, args, {
        stdio: 'pipe',
        detached: false
      });

      let output = '';
      
      mongoProcess.stdout.on('data', (data) => {
        output += data.toString();
        console.log(data.toString().trim());
      });

      mongoProcess.stderr.on('data', (data) => {
        output += data.toString();
        console.error(data.toString().trim());
      });

      mongoProcess.on('close', async (code) => {
        if (code === 0) {
          console.log('✅ MongoDB fork 进程启动成功');
          
          // 等待端口就绪
          console.log('⏳ 等待 MongoDB 端口就绪...');
          for (let i = 0; i < 30; i++) {
            if (await this.isPortReady()) {
              console.log('✅ MongoDB 端口就绪');
              resolve(true);
              return;
            }
            await new Promise(r => setTimeout(r, 1000));
          }
          
          console.log('❌ MongoDB 端口等待超时');
          resolve(false);
        } else {
          console.error(`❌ MongoDB 启动失败，退出码: ${code}`);
          console.error('输出:', output);
          resolve(false);
        }
      });

      mongoProcess.on('error', (error) => {
        console.error('❌ MongoDB 启动错误:', error.message);
        resolve(false);
      });
    });
  }

  // 停止 MongoDB
  async stop() {
    console.log('🛑 停止 MongoDB...');
    
    return new Promise((resolve) => {
      exec('pkill -TERM mongod', (error) => {
        if (error) {
          console.log('ℹ️ MongoDB 未运行或已停止');
        } else {
          console.log('✅ MongoDB 停止信号已发送');
        }
        resolve();
      });
    });
  }

  // 确保 MongoDB 运行
  async ensureRunning() {
    console.log('🔍 检查 MongoDB 状态...');
    
    if (await this.isRunning() && await this.isPortReady()) {
      console.log('✅ MongoDB 已运行并就绪');
      return true;
    }

    console.log('📦 MongoDB 未运行，正在启动...');
    return await this.start();
  }
}

module.exports = MongoDBManager;









