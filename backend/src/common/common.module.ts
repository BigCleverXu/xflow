import { Global, Module } from '@nestjs/common';
import { PaginationService } from '@/common/services/pagination.service';
import { SanitizationService } from '@/common/services/sanitization.service';

@Global()
@Module({
  providers: [PaginationService, SanitizationService],
  exports: [PaginationService, SanitizationService],
})
export class CommonModule {}
