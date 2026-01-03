// app.js
App({
  onLaunch() {
    // 初始化本地存储
    this.initStorage();
  },

  globalData: {
    // 中队列表
    squadrons: ['一中队', '二中队', '三中队'],

    // 12天周期轮回规则
    // 第0-3天: 上午场, 第4-5天: 休息, 第6-9天: 下午场, 第10-11天: 休息
    cycleLength: 12,

    // 各中队循环起始日期 (都从上午场第0天开始)
    squadronCycleStart: {
      '一中队': '2026-01-01',  // 1月1日开始上午场
      '二中队': '2026-01-09',  // 1月9日开始上午场  
      '三中队': '2026-01-05'   // 1月5日开始上午场
    },

    // 机场数据
    airports: {
      da42ng: [
        { code: 'ZHJM', elevation: 125.4 },
        { code: 'ZHXF', elevation: 71.9 },
        { code: 'TLMP', elevation: 341 },
        { code: 'ZWHZ', elevation: 517 },
        { code: 'WEH', elevation: 350 }
      ],
      da40ng: [
        { code: 'ZHJM', elevation: 125.4 },
        { code: 'ZHXF', elevation: 71.9 }
      ]
    },

    // 飞机数据
    aircrafts: ['B-12KU', 'B-10A9', 'B-12PJ']
  },

  initStorage() {
    // 初始化各中队数据存储
    const squadrons = this.globalData.squadrons;
    squadrons.forEach(squadron => {
      const key = `flightData_${squadron}`;
      if (!wx.getStorageSync(key)) {
        wx.setStorageSync(key, {});
      }
    });
  },

  // 计算指定日期的默认状态
  getDefaultStatus(squadron, dateStr) {
    // 获取该中队的循环起始日期
    const cycleStartStr = this.globalData.squadronCycleStart[squadron];
    const cycleStart = new Date(cycleStartStr);
    const targetDate = new Date(dateStr);

    // 计算目标日期与循环起始日期的天数差
    const diffTime = targetDate.getTime() - cycleStart.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // 计算在12天周期中的位置 (支持负数，即向前推导)
    let cycleDay = diffDays % this.globalData.cycleLength;
    if (cycleDay < 0) {
      cycleDay += this.globalData.cycleLength;
    }

    // 根据周期日确定状态
    // 第0-3天: 上午场, 第4-5天: 休息, 第6-9天: 下午场, 第10-11天: 休息
    if (cycleDay >= 0 && cycleDay <= 3) {
      return '上'; // 上午场
    } else if (cycleDay >= 4 && cycleDay <= 5) {
      return '休'; // 休息
    } else if (cycleDay >= 6 && cycleDay <= 9) {
      return '下'; // 下午场
    } else {
      return '休'; // 休息 (第10-11天)
    }
  },

  // 保存日期状态
  saveDayStatus(squadron, dateStr, status, note) {
    const key = `flightData_${squadron}`;
    let data = wx.getStorageSync(key) || {};

    if (status === null && !note) {
      // 删除该日期的自定义数据
      delete data[dateStr];
    } else {
      data[dateStr] = {
        status: status,
        note: note || ''
      };
    }

    wx.setStorageSync(key, data);
  },

  // 获取日期状态
  getDayStatus(squadron, dateStr) {
    const key = `flightData_${squadron}`;
    const data = wx.getStorageSync(key) || {};

    if (data[dateStr]) {
      return data[dateStr];
    }

    // 返回默认状态
    return {
      status: this.getDefaultStatus(squadron, dateStr),
      note: '',
      isDefault: true
    };
  }
});
