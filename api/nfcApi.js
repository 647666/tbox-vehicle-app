// nfcApi.js - NFC相关API（贴近识别版本）
import request from './request.js';

class NFCApi {
  constructor() {
    // 修复：移除baseUrl中的/api/v1前缀，因为request.js已经包含了
    this.baseUrl = '/vehicles';
  }

  /**
   * 开始NFC寻找流程（寻找附近的NFC卡）
   * @param {string} vehicleId - 车辆ID
   * @param {string} userId - 用户ID（可选）
   * @returns {Promise} API响应
   */
  async findNFC(vehicleId, userId = 'unknown') {
    try {
      console.log('🚀 开始NFC寻找流程，车辆ID:', vehicleId);
      
      // 使用新的FINDNFC指令格式
      const commandData = {
        cmdsn: "2001",
        command: "FINDNFC",
        timeout: 15
      };
      
      console.log('📤 NFC寻找指令数据:', commandData);
      
      const response = await request.post(`${this.baseUrl}/${vehicleId}/nfc/command`, commandData);
      
      console.log('📥 NFC寻找指令响应:', response);
      
      if (response.code === 200) {
        console.log('✅ NFC寻找指令发送成功！');
        return response;
      } else {
        console.log('❌ NFC寻找指令失败:', response.message);
        throw new Error(response.message || 'NFC寻找指令失败');
      }
      
    } catch (error) {
      console.error('❌ NFC寻找指令发送失败:', error);
      throw error;
    }
  }

  /**
   * 添加NFC卡片（通过卡号输入）
   * @param {string} vehicleId - 车辆ID
   * @param {string} nfcId - NFC卡号
   * @param {string} cmdsn - 命令序列号（可选，默认2001）
   * @returns {Promise} API响应
   */
  async addNFCByCardNumber(vehicleId, nfcId, cmdsn = '2001') {
    try {
      console.log('🚀 添加NFC卡片，车辆ID:', vehicleId, '卡号:', nfcId);
      
      // 验证NFC卡号格式
      if (!this.validateNFCId(nfcId)) {
        throw new Error('无效的NFC卡号格式');
      }
      
      // 构建请求数据
      const requestData = {
        cmdsn: cmdsn,
        command: "ADDNFC",
        nfcid: [nfcId]
      };
      
      console.log('📤 NFC添加请求数据:', requestData);
      
      const response = await request.post(`${this.baseUrl}/${vehicleId}/nfc/command`, requestData);
      
      console.log('📥 NFC添加响应:', response);
      
      if (response.code === 200) {
        console.log('✅ NFC添加指令发送成功！');
        return response;
      } else {
        console.log('❌ NFC添加指令失败:', response.message);
        throw new Error(response.message || 'NFC添加指令失败');
      }
      
    } catch (error) {
      console.error('❌ NFC添加指令发送失败:', error);
      throw error;
    }
  }

  /**
   * 开始NFC添加流程（等待NFC卡贴近识别）
   * @param {string} vehicleId - 车辆ID
   * @param {string} userId - 用户ID（可选）
   * @returns {Promise} API响应
   */
  async addNFC(vehicleId, userId = 'unknown') {
    try {
      console.log('🚀 开始NFC添加流程，车辆ID:', vehicleId);
      
      // 尝试多种请求格式来解决400错误
      const requestFormats = [
        // 格式1: 只包含user_id
        {
          name: '格式1: 只包含user_id',
          data: {
            user_id: userId
          }
        },
        
        // 格式2: 包含command字段
        {
          name: '格式2: 包含command字段',
          data: {
            command: 'ADDNFC',
            user_id: userId
          }
        },
        
        // 格式3: 包含空的nfcid数组
        {
          name: '格式3: 包含空的nfcid数组',
          data: {
            user_id: userId,
            nfcid: []
          }
        },
        
        // 格式4: 包含command和空的nfcid
        {
          name: '格式4: 包含command和空的nfcid',
          data: {
            command: 'ADDNFC',
            user_id: userId,
            nfcid: []
          }
        },
        
        // 格式5: 空对象
        {
          name: '格式5: 空对象',
          data: {}
        }
      ];

      // 逐个尝试不同的格式
      for (const format of requestFormats) {
        try {
          console.log(`🧪 尝试${format.name}...`);
          console.log('📤 请求数据:', format.data);
          
          const response = await request.post(`${this.baseUrl}/${vehicleId}/nfc/add`, format.data);
          
          console.log('📥 NFC添加指令响应:', response);
          
          if (response.code === 200) {
            console.log(`✅ ${format.name}成功！`);
            return response;
          } else {
            console.log(`❌ ${format.name}失败:`, response.message);
            // 继续尝试下一个格式
          }
        } catch (error) {
          console.log(`❌ ${format.name}异常:`, error.message);
          // 继续尝试下一个格式
        }
      }
      
      // 所有格式都失败了
      throw new Error('所有NFC添加格式都失败了，请检查后端服务');
      
    } catch (error) {
      console.error('❌ NFC添加指令发送失败:', error);
      throw error;
    }
  }

  /**
   * 发送NFC添加指令到后端API（兼容旧版本）
   * @param {string} vehicleId - 车辆ID
   * @param {Array} nfcIds - NFC卡号列表（可选，用于兼容）
   * @returns {Promise} API响应
   */
  async sendAddNFCCommand(vehicleId, nfcIds = []) {
    console.log('发送NFC添加指令:', {
      vehicleId,
      nfcIds,
      url: `${this.baseUrl}/${vehicleId}/nfc/command`
    });
    
    // 使用标准格式发送NFC添加指令
    const commandData = {
      cmdsn: "2001",
      command: "ADDNFC",
      nfcid: nfcIds.length > 0 ? nfcIds : ["0x123456789ABCD"] // 如果没有提供nfcid，使用默认值
    };
    
    console.log('📤 NFC添加指令数据:', commandData);
    
    // 使用后端NFC指令接口
    return await request.post(`${this.baseUrl}/${vehicleId}/nfc/command`, commandData);
  }

  /**
   * 删除NFC卡
   * @param {string} vehicleId - 车辆ID
   * @param {string} nfcId - NFC卡号
   * @param {string} mode - 删除模式：'hardware'（硬件删除）或 'direct'（直接删除）
   * @param {string} cmdsn - 命令序列号（可选）
   * @returns {Promise} API响应
   */
  async deleteNFC(vehicleId, nfcId, mode = 'hardware', cmdsn = '2001') {
    try {
      console.log('🗑️ 删除NFC卡:', {
        vehicleId,
        nfcId,
        mode,
        cmdsn
      });
      
      // 验证NFC卡号格式
      if (!this.validateNFCId(nfcId)) {
        throw new Error('无效的NFC卡号格式');
      }
      
      const requestData = {
        nfc_id: nfcId,
        mode: mode,
        cmdsn: cmdsn,
        command: 'DELNFC'
      };
      
      console.log('📤 NFC删除请求数据:', requestData);
      
      const response = await request.post(`${this.baseUrl}/${vehicleId}/nfc/command`, requestData);
      
      console.log('📥 NFC删除响应:', response);
      
      if (response.code === 200) {
        console.log('✅ NFC删除指令发送成功！');
        return response;
      } else {
        console.log('❌ NFC删除指令失败:', response.message);
        throw new Error(response.message || 'NFC删除指令失败');
      }
      
    } catch (error) {
      console.error('❌ NFC删除指令发送失败:', error);
      throw error;
    }
  }

  /**
   * 直接删除NFC卡（不通过硬件）
   * @param {string} vehicleId - 车辆ID
   * @param {string} nfcId - NFC卡号
   * @returns {Promise} API响应
   */
  async directDeleteNFC(vehicleId, nfcId) {
    return this.deleteNFC(vehicleId, nfcId, 'direct');
  }

  /**
   * 硬件删除NFC卡（通过硬件指令）
   * @param {string} vehicleId - 车辆ID
   * @param {string} nfcId - NFC卡号
   * @param {string} cmdsn - 命令序列号
   * @returns {Promise} API响应
   */
  async hardwareDeleteNFC(vehicleId, nfcId, cmdsn = '2001') {
    return this.deleteNFC(vehicleId, nfcId, 'hardware', cmdsn);
  }

  /**
   * 删除NFC卡（兼容旧版本）
   * @param {string} vehicleId - 车辆ID
   * @param {string} nfcId - NFC卡号
   * @returns {Promise} API响应
   */
  async deleteNFCCompat(vehicleId, nfcId) {
    return await request.delete(`${this.baseUrl}/${vehicleId}/nfc/${nfcId}/delete`);
  }

  // 查询NFC卡列表
  async getNFCList(vehicleId) {
    return await request.get(`${this.baseUrl}/${vehicleId}/nfc/list`);
  }

  // 重命名NFC卡
  async renameNFC(vehicleId, nfcId, name) {
    return await request.put(`${this.baseUrl}/${vehicleId}/nfc/${nfcId}/name`, {
      name: name
    });
  }

  // 设置NFC卡权限
  async setNFCPermission(vehicleId, nfcId, permission) {
    return await request.put(`${this.baseUrl}/${vehicleId}/nfc/${nfcId}/permission`, {
      permission: permission
    });
  }

  // 获取NFC卡使用记录
  async getNFCUsageHistory(vehicleId, nfcId, page = 1, size = 10) {
    return await request.get(`${this.baseUrl}/${vehicleId}/nfc/${nfcId}/history`, {
      page: page,
      size: size
    });
  }

  // 批量操作NFC卡
  async batchOperationNFC(vehicleId, operation, nfcIds) {
    return await request.post(`${this.baseUrl}/${vehicleId}/nfc/batch`, {
      operation: operation,
      nfcids: nfcIds
    });
  }

  /**
   * 查询NFC卡号（从硬件获取已识别的NFC卡）
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async queryNFCCards(vehicleId) {
    try {
      console.log('🔍 查询NFC卡号，车辆ID:', vehicleId);
      
      // 尝试多种请求格式
      const requestFormats = [
        // 格式1: 标准格式（包含cmdsn和command）
        {
          name: '格式1: 标准格式（包含cmdsn和command）',
          data: {
            cmdsn: "2001",
            command: "QUENFC"
          }
        },
        
        // 格式2: 包含commandId
        {
          name: '格式2: 包含commandId',
          data: {
            commandId: 'QUENFC'
          }
        },
        
        // 格式3: 包含action和commandId
        {
          name: '格式3: 包含action和commandId',
          data: {
            action: 'query_nfc_cards',
            commandId: 'QUENFC'
          }
        },
        
        // 格式4: 包含command字段
        {
          name: '格式4: 包含command字段',
          data: {
            command: 'QUENFC'
          }
        },
        
        // 格式5: 空对象
        {
          name: '格式5: 空对象',
          data: {}
        }
      ];

      // 逐个尝试不同的格式
      for (const format of requestFormats) {
        try {
          console.log(`🧪 尝试${format.name}...`);
          console.log('📤 请求数据:', format.data);
          
          const response = await request.post(`${this.baseUrl}/${vehicleId}/query-nfc`, format.data);
          
          console.log('📥 NFC查询指令响应:', response);
          
          if (response.code === 200) {
            console.log(`✅ ${format.name}成功！`);
            return response;
          } else {
            console.log(`❌ ${format.name}失败:`, response.message);
            // 继续尝试下一个格式
          }
        } catch (error) {
          console.log(`❌ ${format.name}异常:`, error.message);
          // 继续尝试下一个格式
        }
      }
      
      // 所有格式都失败了
      throw new Error('所有NFC查询格式都失败了，请检查后端服务');
      
    } catch (error) {
      console.error('❌ NFC查询指令发送失败:', error);
      throw error;
    }
  }

  /**
   * 验证NFC卡号格式
   * @param {string} nfcId - NFC卡号
   * @returns {boolean} 是否有效
   */
  validateNFCId(nfcId) {
    if (!nfcId || typeof nfcId !== 'string') {
      return false;
    }

    const patterns = [
      /^0x[0-9A-Fa-f]{12}$/,  // 0x + 6字节16进制 = 12字符
      /^0x[0-9A-Fa-f]{8}$/,   // 0x + 4字节16进制 = 8字符
      /^0x[0-9A-Fa-f]{6}$/,   // 0x + 3字节16进制 = 6字符
      /^[0-9A-Fa-f]{14}$/,    // 7字节16进制 = 14字符（不带0x前缀）
      /^[0-9A-Fa-f]{8}$/,     // 4字节16进制 = 8字符（不带0x前缀）
      /^[0-9A-Fa-f]{6}$/,     // 3字节16进制 = 6字符（不带0x前缀）
      /^[0-9]{10}$/,          // 10位数字
    ];

    return patterns.some(pattern => pattern.test(nfcId));
  }
}

export default new NFCApi(); 