import { BaseNodeModel, type ExtendedAnchorConfig } from './BaseNodeModel'

/**
 * 开始节点模型类
 * 作为流程的起点，只有右侧输出连接点
 * 该节点不可被删除，确保流程始终有唯一的起点
 */
export class StartNodeModel extends BaseNodeModel {
  /**
   * 节点是否可被删除
   * 开始节点不可删除
   */
  isDeletable = false

  /**
   * 获取默认锚点配置
   * 开始节点只有右侧输出连接点
   * @returns 锚点配置数组
   */
  getDefaultAnchor(): ExtendedAnchorConfig[] {
    const { x, y, width, id } = this
    return [
      {
        x: x + width / 2,
        y: y,
        id: `${id}_output`,
        type: 'output'
      }
    ]
  }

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
      data: '',
      ...super.getDefaultProperties()
    }
  }

  /**
   * 初始化节点数据
   * @param data 节点数据
   */
  initNodeData(data: any) {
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
