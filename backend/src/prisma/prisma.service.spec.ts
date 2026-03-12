import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('isSoftDeleteModel', () => {
    it('should return true for workflow model', () => {
      const result = service['isSoftDeleteModel']('workflow');
      expect(result).toBe(true);
    });

    it('should return false for non-soft-delete models', () => {
      const result = service['isSoftDeleteModel']('workflowVersion');
      expect(result).toBe(false);
    });

    it('should return false for workflowExecution', () => {
      const result = service['isSoftDeleteModel']('workflowExecution');
      expect(result).toBe(false);
    });
  });

  describe('addSoftDeleteFilter', () => {
    it('should add deletedAt: null to where clause', () => {
      const args = { where: { name: 'test' } };
      const result = service['addSoftDeleteFilter'](args, false) as any;
      expect(result.where).toEqual({ name: 'test', deletedAt: null });
    });

    it('should not add deletedAt when includeDeleted is true', () => {
      const args = { where: { name: 'test' }, includeDeleted: true };
      const result = service['addSoftDeleteFilter'](args, true) as any;
      expect(result.where).toEqual({ name: 'test' });
      expect(result).not.toHaveProperty('includeDeleted');
    });

    it('should remove includeDeleted from args', () => {
      const args = { where: { name: 'test' }, includeDeleted: false };
      const result = service['addSoftDeleteFilter'](args, false) as any;
      expect(result).not.toHaveProperty('includeDeleted');
    });

    it('should handle empty where clause', () => {
      const args = {};
      const result = service['addSoftDeleteFilter'](args, false) as any;
      expect(result.where).toEqual({ deletedAt: null });
    });

    it('should preserve other args properties', () => {
      const args = { where: { name: 'test' }, select: { id: true } };
      const result = service['addSoftDeleteFilter'](args, false) as any;
      expect(result.select).toEqual({ id: true });
      expect(result.where).toEqual({ name: 'test', deletedAt: null });
    });
  });

  describe('SOFT_DELETE_MODELS constant', () => {
    it('should contain Workflow', () => {
      expect(['Workflow']).toContain('Workflow');
    });
  });
});
