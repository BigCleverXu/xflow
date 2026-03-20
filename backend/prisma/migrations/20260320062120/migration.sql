-- CreateTable
CREATE TABLE `workflow` (
    `id` VARCHAR(191) NOT NULL,
    `instance_id` VARCHAR(32) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `status` ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
    `current_version` INTEGER NOT NULL DEFAULT 1,
    `current_version_status` ENUM('draft', 'published', 'history') NOT NULL DEFAULT 'draft',
    `latest_published_version` INTEGER NULL,
    `latest_published_at` DATETIME(3) NULL,
    `creator_id` VARCHAR(36) NOT NULL,
    `creator_name` VARCHAR(100) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    UNIQUE INDEX `workflow_instance_id_key`(`instance_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workflow_version` (
    `id` VARCHAR(191) NOT NULL,
    `workflow_id` VARCHAR(36) NOT NULL,
    `version_number` INTEGER NOT NULL,
    `description` TEXT NULL,
    `creator_id` VARCHAR(36) NOT NULL,
    `creator_name` VARCHAR(100) NOT NULL,
    `status` ENUM('draft', 'published', 'history') NOT NULL DEFAULT 'draft',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `workflow_version_workflow_id_idx`(`workflow_id`),
    INDEX `workflow_version_version_number_idx`(`version_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workflow_snapshot` (
    `id` VARCHAR(191) NOT NULL,
    `version_id` VARCHAR(36) NULL,
    `workflow_id` VARCHAR(36) NOT NULL,
    `definition` JSON NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `workflow_snapshot_version_id_key`(`version_id`),
    INDEX `workflow_snapshot_workflow_id_idx`(`workflow_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workflow_execution` (
    `id` VARCHAR(191) NOT NULL,
    `workflow_id` VARCHAR(36) NOT NULL,
    `version_number` INTEGER NOT NULL,
    `status` ENUM('pending', 'running', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'pending',
    `start_time` VARCHAR(17) NULL,
    `end_time` VARCHAR(17) NULL,
    `executor_id` VARCHAR(36) NOT NULL,
    `executor_name` VARCHAR(100) NOT NULL,
    `result_summary` TEXT NULL,
    `error_message` TEXT NULL,
    `current_node_id` VARCHAR(100) NULL,
    `previous_node_id` VARCHAR(100) NULL,
    `current_node_text` VARCHAR(255) NULL,
    `completed_nodes` INTEGER NOT NULL DEFAULT 0,
    `total_nodes` INTEGER NOT NULL DEFAULT 0,
    `input_data` JSON NULL,
    `skip_publish_check` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `workflow_execution_workflow_id_idx`(`workflow_id`),
    INDEX `workflow_execution_status_idx`(`status`),
    INDEX `workflow_execution_start_time_idx`(`start_time`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workflow_node_execution_log` (
    `id` VARCHAR(191) NOT NULL,
    `execution_id` VARCHAR(36) NOT NULL,
    `node_id` VARCHAR(100) NOT NULL,
    `node_type` VARCHAR(50) NOT NULL,
    `node_text` VARCHAR(255) NULL,
    `status` ENUM('started', 'completed', 'error') NOT NULL,
    `start_time` VARCHAR(17) NOT NULL,
    `end_time` VARCHAR(17) NULL,
    `input_data` JSON NULL,
    `output_data` JSON NULL,
    `error_message` TEXT NULL,
    `duration` INTEGER NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `workflow_node_execution_log_execution_id_idx`(`execution_id`),
    INDEX `workflow_node_execution_log_node_id_idx`(`node_id`),
    INDEX `workflow_node_execution_log_status_idx`(`status`),
    INDEX `workflow_node_execution_log_start_time_idx`(`start_time`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workflow_execution_log` (
    `id` VARCHAR(191) NOT NULL,
    `instance_id` VARCHAR(32) NULL,
    `execution_id` VARCHAR(36) NOT NULL,
    `log_time` VARCHAR(17) NOT NULL,
    `log_level` ENUM('DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL') NOT NULL,
    `message` TEXT NOT NULL,
    `node_id` VARCHAR(100) NULL,
    `node_type` VARCHAR(50) NULL,
    `operator_id` VARCHAR(36) NULL,
    `metadata` JSON NULL,
    `execution_time` INTEGER NULL,
    `category` ENUM('SYSTEM', 'EXECUTION') NULL DEFAULT 'EXECUTION',
    `source` VARCHAR(100) NULL,
    `trace_id` VARCHAR(64) NULL,
    `tags` JSON NULL,

    INDEX `workflow_execution_log_execution_id_idx`(`execution_id`),
    INDEX `workflow_execution_log_log_level_idx`(`log_level`),
    INDEX `workflow_execution_log_log_time_idx`(`log_time`),
    INDEX `workflow_execution_log_trace_id_idx`(`trace_id`),
    INDEX `workflow_execution_log_category_idx`(`category`),
    INDEX `workflow_execution_log_execution_id_trace_id_idx`(`execution_id`, `trace_id`),
    INDEX `workflow_execution_log_instance_id_idx`(`instance_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workflow_status_history` (
    `id` VARCHAR(191) NOT NULL,
    `workflow_id` VARCHAR(36) NOT NULL,
    `from_status` VARCHAR(50) NULL,
    `to_status` VARCHAR(50) NOT NULL,
    `changed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `changed_by_id` VARCHAR(36) NOT NULL,
    `changed_by_name` VARCHAR(100) NOT NULL,
    `reason` TEXT NULL,

    INDEX `workflow_status_history_workflow_id_idx`(`workflow_id`),
    INDEX `workflow_status_history_changed_at_idx`(`changed_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `operate_log` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_ip` VARCHAR(45) NULL,
    `interface_path` VARCHAR(255) NULL,
    `http_method` VARCHAR(10) NULL,
    `description` VARCHAR(500) NULL,
    `module` VARCHAR(100) NULL,
    `request_params` JSON NULL,
    `response_summary` JSON NULL,
    `status` ENUM('success', 'fail') NOT NULL DEFAULT 'success',
    `error_message` TEXT NULL,
    `operate_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `duration` INTEGER NOT NULL DEFAULT 0,

    INDEX `operate_log_user_ip_idx`(`user_ip`),
    INDEX `operate_log_interface_path_idx`(`interface_path`),
    INDEX `operate_log_module_idx`(`module`),
    INDEX `operate_log_status_idx`(`status`),
    INDEX `operate_log_operate_time_idx`(`operate_time`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `workflow_version` ADD CONSTRAINT `workflow_version_workflow_id_fkey` FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workflow_snapshot` ADD CONSTRAINT `workflow_snapshot_version_id_fkey` FOREIGN KEY (`version_id`) REFERENCES `workflow_version`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workflow_snapshot` ADD CONSTRAINT `workflow_snapshot_workflow_id_fkey` FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workflow_execution` ADD CONSTRAINT `workflow_execution_workflow_id_fkey` FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workflow_node_execution_log` ADD CONSTRAINT `workflow_node_execution_log_execution_id_fkey` FOREIGN KEY (`execution_id`) REFERENCES `workflow_execution`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workflow_execution_log` ADD CONSTRAINT `workflow_execution_log_execution_id_fkey` FOREIGN KEY (`execution_id`) REFERENCES `workflow_execution`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workflow_status_history` ADD CONSTRAINT `workflow_status_history_workflow_id_fkey` FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
