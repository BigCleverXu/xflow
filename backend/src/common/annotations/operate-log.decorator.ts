import { SetMetadata } from '@nestjs/common';

export const OPERATE_LOG_KEY = 'operate_log';

export interface OperateLogOptions {
  description: string;
  module?: string;
}

export const OperateLog = (options: OperateLogOptions) =>
  SetMetadata(OPERATE_LOG_KEY, options);
