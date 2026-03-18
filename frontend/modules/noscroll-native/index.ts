import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

const { NoScrollModule } = NativeModules;

interface NoScrollNativeModule {
  isAccessibilityServiceEnabled(): Promise<boolean>;
  openAccessibilitySettings(): void;
  checkOverlayPermission(): Promise<boolean>;
  requestOverlayPermission(): void;
  startMonitoring(config: MonitoringConfig): void;
  stopMonitoring(): void;
  getUsageStats(): Promise<UsageStats>;
}

export interface MonitoringConfig {
  apps: {
    packageName: string;
    enabled: boolean;
    timeLimit: number; // seconds
  }[];
}

export interface UsageStats {
  instagram: {
    timeSpent: number;
    blockCount: number;
  };
  youtube: {
    timeSpent: number;
    blockCount: number;
  };
}

export interface BlockEvent {
  packageName: string;
  appName: string;
  timeSpent: number;
  timestamp: number;
}

class NoScrollNative {
  private eventEmitter: NativeEventEmitter | null = null;
  private module: NoScrollNativeModule | null = null;

  constructor() {
    if (Platform.OS === 'android' && NoScrollModule) {
      this.module = NoScrollModule as NoScrollNativeModule;
      this.eventEmitter = new NativeEventEmitter(NoScrollModule);
    }
  }

  isAvailable(): boolean {
    return Platform.OS === 'android' && this.module !== null;
  }

  async isAccessibilityServiceEnabled(): Promise<boolean> {
    if (!this.module) return false;
    try {
      return await this.module.isAccessibilityServiceEnabled();
    } catch (error) {
      console.error('Error checking accessibility service:', error);
      return false;
    }
  }

  openAccessibilitySettings(): void {
    if (!this.module) return;
    try {
      this.module.openAccessibilitySettings();
    } catch (error) {
      console.error('Error opening accessibility settings:', error);
    }
  }

  async checkOverlayPermission(): Promise<boolean> {
    if (!this.module) return false;
    try {
      return await this.module.checkOverlayPermission();
    } catch (error) {
      console.error('Error checking overlay permission:', error);
      return false;
    }
  }

  requestOverlayPermission(): void {
    if (!this.module) return;
    try {
      this.module.requestOverlayPermission();
    } catch (error) {
      console.error('Error requesting overlay permission:', error);
    }
  }

  startMonitoring(config: MonitoringConfig): void {
    if (!this.module) return;
    try {
      this.module.startMonitoring(config);
    } catch (error) {
      console.error('Error starting monitoring:', error);
    }
  }

  stopMonitoring(): void {
    if (!this.module) return;
    try {
      this.module.stopMonitoring();
    } catch (error) {
      console.error('Error stopping monitoring:', error);
    }
  }

  async getUsageStats(): Promise<UsageStats> {
    if (!this.module) {
      return {
        instagram: { timeSpent: 0, blockCount: 0 },
        youtube: { timeSpent: 0, blockCount: 0 },
      };
    }
    try {
      return await this.module.getUsageStats();
    } catch (error) {
      console.error('Error getting usage stats:', error);
      return {
        instagram: { timeSpent: 0, blockCount: 0 },
        youtube: { timeSpent: 0, blockCount: 0 },
      };
    }
  }

  onBlockEvent(callback: (event: BlockEvent) => void): () => void {
    if (!this.eventEmitter) return () => {};
    
    const subscription = this.eventEmitter.addListener('onBlockEvent', callback);
    return () => subscription.remove();
  }

  onAppDetected(callback: (data: { packageName: string; appName: string }) => void): () => void {
    if (!this.eventEmitter) return () => {};
    
    const subscription = this.eventEmitter.addListener('onAppDetected', callback);
    return () => subscription.remove();
  }
}

export default new NoScrollNative();