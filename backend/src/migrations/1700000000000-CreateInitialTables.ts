import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class CreateInitialTables1700000000000 implements MigrationInterface {
  name = 'CreateInitialTables1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'workflow',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            comment: '工作流唯一标识符，UUID格式',
          },
          {
            name: 'instance_id',
            type: 'varchar',
            length: '32',
            isUnique: true,
            isNullable: false,
            comment: '工作流实例ID，32位唯一字符串，用于业务层面的唯一标识',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
            isNullable: false,
            comment: '工作流名称，最长255字符，必填字段',
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
            comment: '工作流描述信息，文本类型，可选',
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['draft', 'published'],
            default: "'draft'",
            isNullable: false,
            comment: '工作流状态: draft-草稿, published-已发布',
          },
          {
            name: 'current_version',
            type: 'int',
            default: 1,
            isNullable: false,
            comment: '当前版本号，整数类型，默认为1',
          },
          {
            name: 'current_version_status',
            type: 'enum',
            enum: ['draft', 'published', 'history'],
            default: "'draft'",
            isNullable: false,
            comment:
              '当前版本状态: draft-草稿, published-已发布, history-历史版本',
          },
          {
            name: 'latest_published_version',
            type: 'int',
            isNullable: true,
            comment: '最新发布版本号，整数类型，可为空',
          },
          {
            name: 'latest_published_at',
            type: 'datetime',
            isNullable: true,
            comment: '最新发布时间，datetime类型，可为空',
          },
          {
            name: 'creator_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '创建者ID，UUID格式，关联用户表',
          },
          {
            name: 'creator_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
            comment: '创建者名称，最长100字符',
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
            comment: '创建时间，自动生成',
          },
          {
            name: 'updated_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            isNullable: false,
            comment: '更新时间，自动更新',
          },
          {
            name: 'deleted_at',
            type: 'datetime',
            isNullable: true,
            comment: '软删除时间，用于逻辑删除',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_version',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            comment: '版本记录唯一标识符，UUID格式',
          },
          {
            name: 'workflow_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '关联的工作流ID，外键关联workflow表',
          },
          {
            name: 'version_number',
            type: 'int',
            isNullable: false,
            comment: '版本号，整数类型，递增',
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
            comment: '版本描述信息，文本类型',
          },
          {
            name: 'creator_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '版本创建者ID，UUID格式',
          },
          {
            name: 'creator_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
            comment: '版本创建者名称',
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['draft', 'published', 'history'],
            default: "'draft'",
            isNullable: false,
            comment: '版本状态: draft-草稿, published-已发布, history-历史版本',
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
            comment: '版本创建时间',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_version',
      new TableIndex({
        name: 'IDX_workflow_version_workflow_id',
        columnNames: ['workflow_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_version',
      new TableIndex({
        name: 'IDX_workflow_version_version_number',
        columnNames: ['version_number'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_version',
      new TableForeignKey({
        name: 'FK_workflow_version_workflow',
        columnNames: ['workflow_id'],
        referencedTableName: 'workflow',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_snapshot',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            comment: '快照唯一标识符，UUID格式',
          },
          {
            name: 'version_id',
            type: 'varchar',
            length: '36',
            isNullable: true,
            isUnique: true,
            comment: '关联的版本ID，外键关联workflow_version表，唯一约束',
          },
          {
            name: 'workflow_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '关联的工作流ID，外键关联workflow表',
          },
          {
            name: 'definition',
            type: 'json',
            isNullable: false,
            comment: '工作流定义JSON，包含节点、连线、属性等完整定义',
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
            comment: '快照创建时间',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_snapshot',
      new TableIndex({
        name: 'IDX_workflow_snapshot_workflow_id',
        columnNames: ['workflow_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_snapshot',
      new TableForeignKey({
        name: 'FK_workflow_snapshot_version',
        columnNames: ['version_id'],
        referencedTableName: 'workflow_version',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_snapshot',
      new TableForeignKey({
        name: 'FK_workflow_snapshot_workflow',
        columnNames: ['workflow_id'],
        referencedTableName: 'workflow',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_execution',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            comment: '执行记录唯一标识符，UUID格式',
          },
          {
            name: 'workflow_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '关联的工作流ID，外键关联workflow表',
          },
          {
            name: 'version_number',
            type: 'int',
            isNullable: false,
            comment: '执行的版本号',
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'running', 'completed', 'failed', 'cancelled'],
            default: "'pending'",
            isNullable: false,
            comment:
              '执行状态: pending-待执行, running-执行中, completed-已完成, failed-失败, cancelled-已取消',
          },
          {
            name: 'start_time',
            type: 'varchar',
            length: '17',
            isNullable: true,
            comment: '执行开始时间，VARCHAR(17)格式',
          },
          {
            name: 'end_time',
            type: 'varchar',
            length: '17',
            isNullable: true,
            comment: '执行结束时间，VARCHAR(17)格式',
          },
          {
            name: 'executor_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '执行者ID，UUID格式',
          },
          {
            name: 'executor_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
            comment: '执行者名称',
          },
          {
            name: 'result_summary',
            type: 'text',
            isNullable: true,
            comment: '执行结果摘要，文本类型',
          },
          {
            name: 'error_message',
            type: 'text',
            isNullable: true,
            comment: '错误信息，执行失败时记录',
          },
          {
            name: 'current_node_id',
            type: 'varchar',
            length: '100',
            isNullable: true,
            comment: '当前执行节点ID，最长100字符',
          },
          {
            name: 'current_node_text',
            type: 'varchar',
            length: '255',
            isNullable: true,
            comment: '当前节点文本描述',
          },
          {
            name: 'completed_nodes',
            type: 'int',
            default: 0,
            comment: '已完成节点数量',
          },
          {
            name: 'total_nodes',
            type: 'int',
            default: 0,
            comment: '总节点数量',
          },
          {
            name: 'input_variables',
            type: 'json',
            isNullable: true,
            comment: '输入变量，JSON格式',
          },
          {
            name: 'skip_publish_check',
            type: 'boolean',
            default: false,
            isNullable: false,
            comment: '是否跳过发布检查，布尔值，默认false',
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
            comment: '执行记录创建时间',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_execution',
      new TableIndex({
        name: 'IDX_workflow_execution_workflow_id',
        columnNames: ['workflow_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution',
      new TableIndex({
        name: 'IDX_workflow_execution_status',
        columnNames: ['status'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution',
      new TableIndex({
        name: 'IDX_workflow_execution_start_time',
        columnNames: ['start_time'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_execution',
      new TableForeignKey({
        name: 'FK_workflow_execution_workflow',
        columnNames: ['workflow_id'],
        referencedTableName: 'workflow',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_execution_log',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            comment: '日志记录唯一标识符，UUID格式',
          },
          {
            name: 'execution_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '关联的执行记录ID，外键关联workflow_execution表',
          },
          {
            name: 'instance_id',
            type: 'varchar',
            length: '32',
            isNullable: true,
            comment: '工作流实例ID，关联workflow表的instance_id字段',
          },
          {
            name: 'log_time',
            type: 'varchar',
            length: '17',
            isNullable: false,
            comment: '日志记录时间，VARCHAR(17)格式',
          },
          {
            name: 'log_level',
            type: 'enum',
            enum: ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'],
            isNullable: false,
            comment: '日志级别: DEBUG, INFO, WARN, ERROR, FATAL',
          },
          {
            name: 'message',
            type: 'text',
            isNullable: false,
            comment: '日志消息内容',
          },
          {
            name: 'node_id',
            type: 'varchar',
            length: '36',
            isNullable: true,
            comment: '相关节点ID，可为空',
          },
          {
            name: 'node_type',
            type: 'varchar',
            length: '50',
            isNullable: true,
            comment: '节点类型，最长50字符',
          },
          {
            name: 'operator_id',
            type: 'varchar',
            length: '36',
            isNullable: true,
            comment: '操作者ID，可为空',
          },
          {
            name: 'metadata',
            type: 'json',
            isNullable: true,
            comment: '元数据，JSON格式，存储额外信息',
          },
          {
            name: 'execution_time',
            type: 'int',
            isNullable: true,
            comment: '执行耗时(毫秒)',
          },
          {
            name: 'category',
            type: 'enum',
            enum: ['SYSTEM', 'EXECUTION', 'PERFORMANCE', 'AUDIT'],
            isNullable: true,
            default: "'EXECUTION'",
            comment: '日志分类',
          },
          {
            name: 'source',
            type: 'varchar',
            length: '100',
            isNullable: true,
            comment: '日志来源',
          },
          {
            name: 'trace_id',
            type: 'varchar',
            length: '64',
            isNullable: true,
            comment: '追踪ID',
          },
          {
            name: 'tags',
            type: 'json',
            isNullable: true,
            comment: '标签数组',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_execution_id',
        columnNames: ['execution_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_instance_id',
        columnNames: ['instance_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_log_level',
        columnNames: ['log_level'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_log_time',
        columnNames: ['log_time'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_trace_id',
        columnNames: ['trace_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_category',
        columnNames: ['category'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_execution_trace',
        columnNames: ['execution_id', 'trace_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_execution_log',
      new TableForeignKey({
        name: 'FK_workflow_execution_log_execution',
        columnNames: ['execution_id'],
        referencedTableName: 'workflow_execution',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_node_execution_log',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            comment: '节点执行日志唯一标识符，UUID格式',
          },
          {
            name: 'execution_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '关联的执行记录ID，外键关联workflow_execution表',
          },
          {
            name: 'node_id',
            type: 'varchar',
            length: '100',
            isNullable: false,
            comment: '节点ID，最长100字符',
          },
          {
            name: 'node_type',
            type: 'varchar',
            length: '50',
            isNullable: false,
            comment: '节点类型，最长50字符',
          },
          {
            name: 'node_text',
            type: 'varchar',
            length: '255',
            isNullable: true,
            comment: '节点文本描述',
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['started', 'completed', 'error'],
            isNullable: false,
            comment:
              '节点执行状态: started-已开始, completed-已完成, error-错误',
          },
          {
            name: 'start_time',
            type: 'varchar',
            length: '17',
            isNullable: false,
            comment: '节点开始执行时间，VARCHAR(17)格式',
          },
          {
            name: 'end_time',
            type: 'varchar',
            length: '17',
            isNullable: true,
            comment: '节点执行结束时间，VARCHAR(17)格式',
          },
          {
            name: 'input_data',
            type: 'json',
            isNullable: true,
            comment: '节点输入数据，JSON格式',
          },
          {
            name: 'output_data',
            type: 'json',
            isNullable: true,
            comment: '节点输出数据，JSON格式',
          },
          {
            name: 'error_message',
            type: 'text',
            isNullable: true,
            comment: '错误信息，节点执行失败时记录',
          },
          {
            name: 'duration',
            type: 'int',
            isNullable: true,
            comment: '执行时长，单位毫秒',
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
            comment: '日志创建时间',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_node_execution_log',
      new TableIndex({
        name: 'IDX_workflow_node_execution_log_execution_id',
        columnNames: ['execution_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_node_execution_log',
      new TableIndex({
        name: 'IDX_workflow_node_execution_log_node_id',
        columnNames: ['node_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_node_execution_log',
      new TableIndex({
        name: 'IDX_workflow_node_execution_log_status',
        columnNames: ['status'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_node_execution_log',
      new TableIndex({
        name: 'IDX_workflow_node_execution_log_start_time',
        columnNames: ['start_time'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_node_execution_log',
      new TableForeignKey({
        name: 'FK_workflow_node_execution_log_execution',
        columnNames: ['execution_id'],
        referencedTableName: 'workflow_execution',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_status_history',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            comment: '状态历史记录唯一标识符，UUID格式',
          },
          {
            name: 'workflow_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '关联的工作流ID，外键关联workflow表',
          },
          {
            name: 'from_status',
            type: 'varchar',
            length: '50',
            isNullable: true,
            comment: '变更前状态，可为空(首次创建时)',
          },
          {
            name: 'to_status',
            type: 'varchar',
            length: '50',
            isNullable: false,
            comment: '变更后状态',
          },
          {
            name: 'changed_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
            comment: '状态变更时间',
          },
          {
            name: 'changed_by_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
            comment: '变更操作者ID，UUID格式',
          },
          {
            name: 'changed_by_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
            comment: '变更操作者名称',
          },
          {
            name: 'reason',
            type: 'text',
            isNullable: true,
            comment: '状态变更原因说明',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_status_history',
      new TableIndex({
        name: 'IDX_workflow_status_history_workflow_id',
        columnNames: ['workflow_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_status_history',
      new TableIndex({
        name: 'IDX_workflow_status_history_changed_at',
        columnNames: ['changed_at'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_status_history',
      new TableForeignKey({
        name: 'FK_workflow_status_history_workflow',
        columnNames: ['workflow_id'],
        referencedTableName: 'workflow',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('workflow_status_history', true);
    await queryRunner.dropTable('workflow_node_execution_log', true);
    await queryRunner.dropTable('workflow_execution_log', true);
    await queryRunner.dropTable('workflow_execution', true);
    await queryRunner.dropTable('workflow_snapshot', true);
    await queryRunner.dropTable('workflow_version', true);
    await queryRunner.dropTable('workflow', true);
  }
}
