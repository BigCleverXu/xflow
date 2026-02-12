import { BaseNodeModel } from './BaseNodeModel'

/**
 * 开始节点模型类
 * 作为流程的起点，支持文本输入功能
 */
export class StartNodeModel extends BaseNodeModel {
  /**
   * 获取默认节点文本
   * @returns 默认文本
   */
  protected getDefaultText(): string {
    return '开始'
  }

  /**
   * 获取默认节点属性
   * @returns 默认属性
   */
  protected getDefaultProperties(): Record<string, any> {
    return {
      text: this.getDefaultText(),
      ...super.getDefaultProperties()
    }
  }

  /**
   * 初始化节点数据
   * @param data 节点数据
   */
  initNodeData(data: any) {
    // 如果有文本属性，使用传入的文本
    if (data.text) {
      this.properties.text = data.text
    }
    super.initNodeData(data)
  }

  /**
   * 更新节点文本
   * @param text 新文本
   */
  updateText(text: string) {
    this.properties.text = text
    this.onUpdate()
  }
}
