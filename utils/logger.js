// utils/logger.js - Centralized logging utility

export class Logger {
  static levels = {
    DEBUG: 'DEBUG',
    INFO: 'INFO',
    WARN: 'WARN',
    ERROR: 'ERROR'
  };

  static getCurrentLevel() {
    const level = process.env.LOG_LEVEL || 'info';
    return level.toUpperCase();
  }

  static shouldLog(level) {
    const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
    const currentLevel = this.getCurrentLevel();
    return levels.indexOf(level) >= levels.indexOf(currentLevel);
  }

  static formatLog(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const baseLog = `[${timestamp}] [${level}] ${message}`;
    return data ? `${baseLog} | ${JSON.stringify(data)}` : baseLog;
  }

  static debug(message, data = null) {
    if (this.shouldLog('DEBUG')) {
      console.log(this.formatLog('DEBUG', message, data));
    }
  }

  static info(message, data = null) {
    if (this.shouldLog('INFO')) {
      console.log(this.formatLog('INFO', message, data));
    }
  }

  static warn(message, data = null) {
    if (this.shouldLog('WARN')) {
      console.warn(this.formatLog('WARN', message, data));
    }
  }

  static error(message, data = null) {
    if (this.shouldLog('ERROR')) {
      console.error(this.formatLog('ERROR', message, data));
    }
  }

  static agentLog(agentName, event, details = null) {
    const message = `[AGENT: ${agentName}] ${event}`;
    this.info(message, details);
  }

  static supervisorLog(event, details = null) {
    const message = `[SUPERVISOR] ${event}`;
    this.info(message, details);
  }
}

export default Logger;
