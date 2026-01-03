// pages/da42ng/da42ng.js
const app = getApp();

Page({
    data: {
        airports: [],
        selectedAirport: 'ZHJM',
        temperature: '',
        showResult: false,
        // 起飞距离结果
        takeoffRoll: '',
        takeoffDistance: '',
        // 着陆距离结果
        landingRoll: '',
        landingDistance: ''
    },

    // DA42NG 起飞距离性能表 (1999kg, 正常程序)
    // 高度 [ft]: 对应 [m], 地面滑跑/15m距离, 温度 0/10/20/30/40/50°C
    takeoffTable: {
        altitudes: [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000], // ft
        altitudesMeters: [0, 305, 610, 914, 1219, 1524, 1829, 2134, 2438, 2743, 3048], // m
        temperatures: [0, 10, 20, 30, 40, 50], // °C
        // 地面滑跑距离 [m]
        groundRoll: [
            [490, 530, 560, 600, 670, 780],     // SL
            [530, 560, 600, 650, 730, 850],     // 1000ft
            [560, 600, 640, 690, 790, 920],     // 2000ft
            [600, 640, 690, 750, 870, 1010],    // 3000ft
            [640, 690, 740, 820, 950, 1100],    // 4000ft
            [690, 750, 800, 890, 1040, null],   // 5000ft
            [750, 800, 860, 990, 1140, null],   // 6000ft
            [810, 870, 940, 1090, 1270, null],  // 7000ft
            [880, 950, 1040, 1200, 1390, null], // 8000ft
            [950, 1040, 1140, 1330, 1540, null],// 9000ft
            [1050, 1130, 1270, 1470, null, null] // 10000ft
        ],
        // 15m/50ft障碍物距离 [m]
        distance15m: [
            [790, 840, 900, 980, 1110, 1310],     // SL
            [840, 900, 970, 1060, 1210, 1440],    // 1000ft
            [900, 970, 1040, 1140, 1330, 1590],   // 2000ft
            [970, 1050, 1130, 1250, 1480, 1770],  // 3000ft
            [1050, 1130, 1220, 1380, 1640, 1980], // 4000ft
            [1130, 1230, 1340, 1530, 1830, null], // 5000ft
            [1240, 1340, 1470, 1720, 2070, null], // 6000ft
            [1350, 1470, 1620, 1940, 2360, null], // 7000ft
            [1490, 1630, 1820, 2210, 2620, null], // 8000ft
            [1650, 1830, 2070, 2500, 2790, null], // 9000ft
            [1850, 2080, 2370, 2660, null, null]  // 10000ft
        ]
    },

    // DA42NG 着陆距离性能表 (1999kg, 襟翼着陆位)
    landingTable: {
        altitudes: [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000], // ft
        altitudesMeters: [0, 305, 610, 914, 1219, 1524, 1829, 2134, 2438, 2743, 3048], // m
        temperatures: [0, 10, 20, 30, 40, 50], // °C
        // 地面滑跑距离 [m]
        groundRoll: [
            [370, 380, 400, 410, 440, 500],     // SL
            [380, 400, 410, 420, 470, 520],     // 1000ft
            [400, 410, 420, 440, 490, 550],     // 2000ft
            [410, 430, 440, 460, 520, 580],     // 3000ft
            [430, 440, 460, 480, 540, 610],     // 4000ft
            [440, 460, 470, 510, 580, null],    // 5000ft
            [460, 480, 490, 540, 610, null],    // 6000ft
            [480, 500, 510, 580, 650, null],    // 7000ft
            [510, 530, 550, 630, 700, null],    // 8000ft
            [550, 570, 610, 680, 760, null],    // 9000ft
            [590, 620, 660, 750, null, null]    // 10000ft
        ],
        // 15m/50ft障碍物距离 [m]
        distance15m: [
            [620, 640, 660, 680, 730, 820],     // SL
            [640, 660, 680, 700, 760, 860],     // 1000ft
            [660, 680, 700, 720, 800, 900],     // 2000ft
            [680, 700, 720, 750, 840, 940],     // 3000ft
            [700, 720, 750, 790, 890, 990],     // 4000ft
            [720, 750, 770, 830, 930, null],    // 5000ft
            [750, 770, 790, 870, 970, null],    // 6000ft
            [780, 800, 830, 920, 1030, null],   // 7000ft
            [820, 850, 880, 990, 1110, null],   // 8000ft
            [870, 900, 950, 1070, 1190, null],  // 9000ft
            [930, 960, 1030, 1160, null, null]  // 10000ft
        ]
    },

    onLoad() {
        // 加载机场数据
        const airports = app.globalData.airports.da42ng;
        this.setData({
            airports: airports,
            selectedAirport: airports[0].code
        });
    },

    // 选择机场
    selectAirport(e) {
        const code = e.currentTarget.dataset.code;
        this.setData({
            selectedAirport: code,
            showResult: false
        });
    },

    // 温度输入
    onTempInput(e) {
        this.setData({
            temperature: e.detail.value,
            showResult: false
        });
    },

    // 计算距离
    calculate() {
        const { selectedAirport, temperature, airports } = this.data;

        if (!temperature) {
            wx.showToast({ title: '请输入气温', icon: 'none' });
            return;
        }

        const temp = parseFloat(temperature);
        if (isNaN(temp)) {
            wx.showToast({ title: '请输入有效的气温', icon: 'none' });
            return;
        }

        // 获取选中机场的高度 (米)
        const airport = airports.find(a => a.code === selectedAirport);
        const elevationMeters = airport ? airport.elevation : 0;

        // 计算起飞距离
        const takeoffRoll = this.interpolateDistance(this.takeoffTable, 'groundRoll', elevationMeters, temp);
        const takeoffDistance = this.interpolateDistance(this.takeoffTable, 'distance15m', elevationMeters, temp);

        // 计算着陆距离
        const landingRoll = this.interpolateDistance(this.landingTable, 'groundRoll', elevationMeters, temp);
        const landingDistance = this.interpolateDistance(this.landingTable, 'distance15m', elevationMeters, temp);

        if (takeoffRoll === null || takeoffDistance === null) {
            wx.showToast({ title: '超出性能表范围', icon: 'none' });
            return;
        }

        this.setData({
            showResult: true,
            takeoffRoll: takeoffRoll.toFixed(0),
            takeoffDistance: takeoffDistance.toFixed(0),
            landingRoll: landingRoll ? landingRoll.toFixed(0) : '-',
            landingDistance: landingDistance ? landingDistance.toFixed(0) : '-'
        });
    },

    /**
     * 双线性插值计算距离
     * @param {Object} table - 性能表数据
     * @param {String} dataType - 'groundRoll' 或 'distance15m'
     * @param {Number} elevationMeters - 机场标高 (米)
     * @param {Number} temperature - 温度 (°C)
     * @returns {Number|null} 计算结果或null(超出范围)
     */
    interpolateDistance(table, dataType, elevationMeters, temperature) {
        const altMeters = table.altitudesMeters;
        const temps = table.temperatures;
        const data = table[dataType];

        // 限制温度范围
        const clampedTemp = Math.max(temps[0], Math.min(temps[temps.length - 1], temperature));

        // 限制高度范围
        const clampedAlt = Math.max(altMeters[0], Math.min(altMeters[altMeters.length - 1], elevationMeters));

        // 找到高度插值区间
        let altLowIdx = 0;
        for (let i = 0; i < altMeters.length - 1; i++) {
            if (clampedAlt >= altMeters[i] && clampedAlt <= altMeters[i + 1]) {
                altLowIdx = i;
                break;
            }
        }
        const altHighIdx = Math.min(altLowIdx + 1, altMeters.length - 1);

        // 找到温度插值区间
        let tempLowIdx = 0;
        for (let i = 0; i < temps.length - 1; i++) {
            if (clampedTemp >= temps[i] && clampedTemp <= temps[i + 1]) {
                tempLowIdx = i;
                break;
            }
        }
        const tempHighIdx = Math.min(tempLowIdx + 1, temps.length - 1);

        // 获取四个角的值
        const v11 = data[altLowIdx][tempLowIdx];   // 低高度低温度
        const v12 = data[altLowIdx][tempHighIdx];  // 低高度高温度
        const v21 = data[altHighIdx][tempLowIdx];  // 高高度低温度
        const v22 = data[altHighIdx][tempHighIdx]; // 高高度高温度

        // 检查是否有null值 (超出性能范围)
        if (v11 === null || v12 === null || v21 === null || v22 === null) {
            // 尝试使用可用的值进行线性插值
            if (v11 !== null && v21 !== null) {
                // 只能按高度插值
                const altRatio = (clampedAlt - altMeters[altLowIdx]) /
                    (altMeters[altHighIdx] - altMeters[altLowIdx] || 1);
                return v11 + (v21 - v11) * altRatio;
            }
            return null;
        }

        // 计算插值比例
        const altRange = altMeters[altHighIdx] - altMeters[altLowIdx];
        const tempRange = temps[tempHighIdx] - temps[tempLowIdx];

        const altRatio = altRange > 0 ? (clampedAlt - altMeters[altLowIdx]) / altRange : 0;
        const tempRatio = tempRange > 0 ? (clampedTemp - temps[tempLowIdx]) / tempRange : 0;

        // 双线性插值
        const v1 = v11 + (v12 - v11) * tempRatio; // 低高度插值
        const v2 = v21 + (v22 - v21) * tempRatio; // 高高度插值
        const result = v1 + (v2 - v1) * altRatio; // 最终插值

        return result;
    },

    // 返回
    goBack() {
        wx.navigateBack();
    }
});
