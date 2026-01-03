// pages/taskbook/taskbook.js
const app = getApp();

Page({
    data: {
        // 飞机选择
        aircrafts: ['B-12KU', 'B-10A9', 'B-12PJ'],
        selectedAircraft: 'B-12KU',

        // 飞机数据 (不同飞机的空机重和力矩)
        aircraftData: {
            emptyWeight: 1460.5,
            emptyMoment: 3531.506,
            basicWeight: 1639.1
        },

        // 各飞机的基础数据 (根据载重数据明细表)
        // 基本重量 = 结构重量 + 标准机组(150kg) + 除冰液(前)
        aircraftBaseData: {
            'B-12KU': { emptyWeight: 1460.5, emptyMoment: 3531.506, deiceFront: 28.6, basicWeight: 1639.1 },
            'B-10A9': { emptyWeight: 1464.5, emptyMoment: 3543.385, deiceFront: 16.5, basicWeight: 1631.0 },
            'B-12PJ': { emptyWeight: 1458.5, emptyMoment: 3524.640, deiceFront: 17.6, basicWeight: 1626.1 }
        },

        // 机场数据
        airports: [],
        selectedAirport: 'ZHJM',
        temperature: '',

        // 距离计算结果
        showDistanceResult: false,
        takeoffRoll: '',
        takeoffDistance: '',
        landingRoll: '',
        landingDistance: '',

        // 力臂数据 (单位: 米)
        arms: {
            frontSeat: 2.30,
            rearSeat: 3.25,
            frontBaggage: 0.60,
            cockpitBaggage: 3.89,
            extBaggage: 4.54,
            stdBaggage: 3.65,
            shortBaggage: 3.97,
            deiceFront: 1.00,
            deiceRear: 4.52,
            mainFuel: 2.63,
            auxFuel: 3.20
        },

        // 输入质量值 (双发默认值)
        frontSeat: '150',
        rearSeat: '',
        frontBaggage: '',
        cockpitBaggage: '',
        extBaggage: '',
        stdBaggage: '',
        shortBaggage: '',
        deiceFront: '28.6',
        deiceRear: '',
        mainFuel: '159',
        auxFuel: '84',

        // 计算的力矩值
        frontSeatMoment: '115.0',
        rearSeatMoment: '0.0',
        frontBaggageMoment: '0.0',
        cockpitBaggageMoment: '0.0',
        extBaggageMoment: '0.0',
        stdBaggageMoment: '0.0',
        shortBaggageMoment: '0.0',
        deiceFrontMoment: '28.6',
        deiceRearMoment: '0.0',
        mainFuelMoment: '0.0',
        auxFuelMoment: '0.0',

        // 汇总数据
        zeroFuelWeight: '1539.1',
        zeroFuelMoment: '3675.1',
        totalWeight: '1539.1',
        totalMoment: '3675.1',

        // 重心位置
        zfwCG: '2.388',
        towCG: '2.388',

        // 动态计算的基本重量 (结构重量 + 机组重量 + 除冰液)
        basicWeight: 1639.1
    },

    onLoad() {
        // 加载机场数据
        const airports = app.globalData.airports.da42ng;

        // 加载当前飞机的默认除冰液值
        const baseData = this.data.aircraftBaseData[this.data.selectedAircraft];

        this.setData({
            airports: airports,
            selectedAirport: airports[0].code,
            deiceFront: baseData.deiceFront.toString(),
            aircraftData: {
                emptyWeight: baseData.emptyWeight,
                emptyMoment: baseData.emptyMoment
            }
        });

        this.calculateWeightBalance();
    },

    onReady() {
        this.drawCGChart();
    },

    // 选择飞机
    selectAircraft(e) {
        const aircraft = e.currentTarget.dataset.aircraft;
        const baseData = this.data.aircraftBaseData[aircraft];

        this.setData({
            selectedAircraft: aircraft,
            aircraftData: {
                emptyWeight: baseData.emptyWeight,
                emptyMoment: baseData.emptyMoment,
                basicWeight: baseData.basicWeight
            },
            deiceFront: baseData.deiceFront.toString(),
            skipBasicWeightToast: true // 切换飞机时不显示提示
        });

        this.calculateWeightBalance();
    },

    // 选择机场
    selectAirport(e) {
        const code = e.currentTarget.dataset.code;
        this.setData({
            selectedAirport: code,
            showDistanceResult: false
        });
    },

    // 温度输入
    onTempInput(e) {
        this.setData({
            temperature: e.detail.value,
            showDistanceResult: false
        });
    },

    // DA42NG 起飞距离性能表 (1999kg, 正常程序)
    takeoffTable: {
        altitudesMeters: [0, 305, 610, 914, 1219, 1524, 1829, 2134, 2438, 2743, 3048],
        temperatures: [0, 10, 20, 30, 40, 50],
        groundRoll: [
            [490, 530, 560, 600, 670, 780],
            [530, 560, 600, 650, 730, 850],
            [560, 600, 640, 690, 790, 920],
            [600, 640, 690, 750, 870, 1010],
            [640, 690, 740, 820, 950, 1100],
            [690, 750, 800, 890, 1040, null],
            [750, 800, 860, 990, 1140, null],
            [810, 870, 940, 1090, 1270, null],
            [880, 950, 1040, 1200, 1390, null],
            [950, 1040, 1140, 1330, 1540, null],
            [1050, 1130, 1270, 1470, null, null]
        ],
        distance15m: [
            [790, 840, 900, 980, 1110, 1310],
            [840, 900, 970, 1060, 1210, 1440],
            [900, 970, 1040, 1140, 1330, 1590],
            [970, 1050, 1130, 1250, 1480, 1770],
            [1050, 1130, 1220, 1380, 1640, 1980],
            [1130, 1230, 1340, 1530, 1830, null],
            [1240, 1340, 1470, 1720, 2070, null],
            [1350, 1470, 1620, 1940, 2360, null],
            [1490, 1630, 1820, 2210, 2620, null],
            [1650, 1830, 2070, 2500, 2790, null],
            [1850, 2080, 2370, 2660, null, null]
        ]
    },

    // DA42NG 着陆距离性能表 (1999kg, 襟翼着陆位)
    landingTable: {
        altitudesMeters: [0, 305, 610, 914, 1219, 1524, 1829, 2134, 2438, 2743, 3048],
        temperatures: [0, 10, 20, 30, 40, 50],
        groundRoll: [
            [370, 380, 400, 410, 440, 500],
            [380, 400, 410, 420, 470, 520],
            [400, 410, 420, 440, 490, 550],
            [410, 430, 440, 460, 520, 580],
            [430, 440, 460, 480, 540, 610],
            [440, 460, 470, 510, 580, null],
            [460, 480, 490, 540, 610, null],
            [480, 500, 510, 580, 650, null],
            [510, 530, 550, 630, 700, null],
            [550, 570, 610, 680, 760, null],
            [590, 620, 660, 750, null, null]
        ],
        distance15m: [
            [620, 640, 660, 680, 730, 820],
            [640, 660, 680, 700, 760, 860],
            [660, 680, 700, 720, 800, 900],
            [680, 700, 720, 750, 840, 940],
            [700, 720, 750, 790, 890, 990],
            [720, 750, 770, 830, 930, null],
            [750, 770, 790, 870, 970, null],
            [780, 800, 830, 920, 1030, null],
            [820, 850, 880, 990, 1110, null],
            [870, 900, 950, 1070, 1190, null],
            [930, 960, 1030, 1160, null, null]
        ]
    },

    // 计算距离
    calculateDistance() {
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

        const airport = airports.find(a => a.code === selectedAirport);
        const elevation = airport ? airport.elevation : 0;

        // 计算起飞距离
        const takeoffRoll = this.interpolateDistance(this.takeoffTable, 'groundRoll', elevation, temp);
        const takeoffDistance = this.interpolateDistance(this.takeoffTable, 'distance15m', elevation, temp);

        // 计算着陆距离
        const landingRoll = this.interpolateDistance(this.landingTable, 'groundRoll', elevation, temp);
        const landingDistance = this.interpolateDistance(this.landingTable, 'distance15m', elevation, temp);

        if (takeoffRoll === null || takeoffDistance === null) {
            wx.showToast({ title: '超出性能表范围', icon: 'none' });
            return;
        }

        this.setData({
            showDistanceResult: true,
            takeoffRoll: takeoffRoll.toFixed(0),
            takeoffDistance: takeoffDistance.toFixed(0),
            landingRoll: landingRoll ? landingRoll.toFixed(0) : '-',
            landingDistance: landingDistance ? landingDistance.toFixed(0) : '-'
        });
    },

    // 双线性插值计算
    interpolateDistance(table, dataType, elevationMeters, temperature) {
        const altMeters = table.altitudesMeters;
        const temps = table.temperatures;
        const data = table[dataType];

        const clampedTemp = Math.max(temps[0], Math.min(temps[temps.length - 1], temperature));
        const clampedAlt = Math.max(altMeters[0], Math.min(altMeters[altMeters.length - 1], elevationMeters));

        let altLowIdx = 0;
        for (let i = 0; i < altMeters.length - 1; i++) {
            if (clampedAlt >= altMeters[i] && clampedAlt <= altMeters[i + 1]) {
                altLowIdx = i;
                break;
            }
        }
        const altHighIdx = Math.min(altLowIdx + 1, altMeters.length - 1);

        let tempLowIdx = 0;
        for (let i = 0; i < temps.length - 1; i++) {
            if (clampedTemp >= temps[i] && clampedTemp <= temps[i + 1]) {
                tempLowIdx = i;
                break;
            }
        }
        const tempHighIdx = Math.min(tempLowIdx + 1, temps.length - 1);

        const v11 = data[altLowIdx][tempLowIdx];
        const v12 = data[altLowIdx][tempHighIdx];
        const v21 = data[altHighIdx][tempLowIdx];
        const v22 = data[altHighIdx][tempHighIdx];

        if (v11 === null || v12 === null || v21 === null || v22 === null) {
            if (v11 !== null && v21 !== null) {
                const altRatio = (clampedAlt - altMeters[altLowIdx]) / (altMeters[altHighIdx] - altMeters[altLowIdx] || 1);
                return v11 + (v21 - v11) * altRatio;
            }
            return null;
        }

        const altRange = altMeters[altHighIdx] - altMeters[altLowIdx];
        const tempRange = temps[tempHighIdx] - temps[tempLowIdx];
        const altRatio = altRange > 0 ? (clampedAlt - altMeters[altLowIdx]) / altRange : 0;
        const tempRatio = tempRange > 0 ? (clampedTemp - temps[tempLowIdx]) / tempRange : 0;

        const v1 = v11 + (v12 - v11) * tempRatio;
        const v2 = v21 + (v22 - v21) * tempRatio;
        return v1 + (v2 - v1) * altRatio;
    },

    // 输入处理函数
    onFrontSeatInput(e) {
        this.setData({ frontSeat: e.detail.value });
        this.calculateWeightBalance();
    },

    onRearSeatInput(e) {
        this.setData({ rearSeat: e.detail.value });
        this.calculateWeightBalance();
    },

    onFrontBaggageInput(e) {
        this.setData({ frontBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onCockpitBaggageInput(e) {
        this.setData({ cockpitBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onExtBaggageInput(e) {
        this.setData({ extBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onStdBaggageInput(e) {
        this.setData({ stdBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onShortBaggageInput(e) {
        this.setData({ shortBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onDeiceFrontInput(e) {
        this.setData({ deiceFront: e.detail.value });
        this.calculateWeightBalance();
    },

    onDeiceRearInput(e) {
        this.setData({ deiceRear: e.detail.value });
        this.calculateWeightBalance();
    },

    onMainFuelInput(e) {
        this.setData({ mainFuel: e.detail.value });
        this.calculateWeightBalance();
    },

    onAuxFuelInput(e) {
        this.setData({ auxFuel: e.detail.value });
        this.calculateWeightBalance();
    },

    // 计算载重平衡
    calculateWeightBalance() {
        const { arms, aircraftData } = this.data;

        // 解析输入值
        const frontSeat = parseFloat(this.data.frontSeat) || 0;
        const rearSeat = parseFloat(this.data.rearSeat) || 0;
        const frontBaggage = parseFloat(this.data.frontBaggage) || 0;
        const cockpitBaggage = parseFloat(this.data.cockpitBaggage) || 0;
        const extBaggage = parseFloat(this.data.extBaggage) || 0;
        const stdBaggage = parseFloat(this.data.stdBaggage) || 0;
        const shortBaggage = parseFloat(this.data.shortBaggage) || 0;
        const deiceFront = parseFloat(this.data.deiceFront) || 0;
        const deiceRear = parseFloat(this.data.deiceRear) || 0;
        const mainFuel = parseFloat(this.data.mainFuel) || 0;
        const auxFuel = parseFloat(this.data.auxFuel) || 0;

        // 计算各项力矩
        const frontSeatMoment = frontSeat * arms.frontSeat;
        const rearSeatMoment = rearSeat * arms.rearSeat;
        const frontBaggageMoment = frontBaggage * arms.frontBaggage;
        const cockpitBaggageMoment = cockpitBaggage * arms.cockpitBaggage;
        const extBaggageMoment = extBaggage * arms.extBaggage;
        const stdBaggageMoment = stdBaggage * arms.stdBaggage;
        const shortBaggageMoment = shortBaggage * arms.shortBaggage;
        const deiceFrontMoment = deiceFront * arms.deiceFront;
        const deiceRearMoment = deiceRear * arms.deiceRear;
        const mainFuelMoment = mainFuel * arms.mainFuel;
        const auxFuelMoment = auxFuel * arms.auxFuel;

        // 计算零燃油重量和力矩
        const zeroFuelWeight = aircraftData.emptyWeight + frontSeat + rearSeat +
            frontBaggage + cockpitBaggage + extBaggage + stdBaggage + shortBaggage +
            deiceFront + deiceRear;

        const zeroFuelMoment = aircraftData.emptyMoment + frontSeatMoment + rearSeatMoment +
            frontBaggageMoment + cockpitBaggageMoment + extBaggageMoment + stdBaggageMoment +
            shortBaggageMoment + deiceFrontMoment + deiceRearMoment;

        // 计算总重量和力矩
        const totalWeight = zeroFuelWeight + mainFuel + auxFuel;
        const totalMoment = zeroFuelMoment + mainFuelMoment + auxFuelMoment;

        // 计算重心位置
        const zfwCG = zeroFuelWeight > 0 ? zeroFuelMoment / zeroFuelWeight : 0;
        const towCG = totalWeight > 0 ? totalMoment / totalWeight : 0;

        // 计算动态基本重量 = 结构重量 + 机组重量(frontSeat) + 除冰液(前)
        const newBasicWeight = parseFloat((aircraftData.emptyWeight + frontSeat + deiceFront).toFixed(1));
        const oldBasicWeight = this.data.basicWeight;

        // 检测基本重量是否变化
        const basicWeightChanged = Math.abs(newBasicWeight - oldBasicWeight) > 0.01;

        this.setData({
            frontSeatMoment: frontSeatMoment.toFixed(3),
            rearSeatMoment: rearSeatMoment.toFixed(3),
            frontBaggageMoment: frontBaggageMoment.toFixed(3),
            cockpitBaggageMoment: cockpitBaggageMoment.toFixed(3),
            extBaggageMoment: extBaggageMoment.toFixed(3),
            stdBaggageMoment: stdBaggageMoment.toFixed(3),
            shortBaggageMoment: shortBaggageMoment.toFixed(3),
            deiceFrontMoment: deiceFrontMoment.toFixed(3),
            deiceRearMoment: deiceRearMoment.toFixed(3),
            mainFuelMoment: mainFuelMoment.toFixed(3),
            auxFuelMoment: auxFuelMoment.toFixed(3),
            zeroFuelWeight: zeroFuelWeight.toFixed(3),
            zeroFuelMoment: zeroFuelMoment.toFixed(3),
            totalWeight: totalWeight.toFixed(3),
            totalMoment: totalMoment.toFixed(3),
            zfwCG: zfwCG.toFixed(3),
            towCG: towCG.toFixed(3),
            basicWeight: newBasicWeight
        });

        // 如果基本重量变化且不是切换飞机，提示用户
        if (basicWeightChanged && oldBasicWeight > 0 && !this.data.skipBasicWeightToast) {
            wx.showToast({
                title: '基本重量已更新: ' + newBasicWeight + ' kg',
                icon: 'none',
                duration: 2000
            });
        }
        // 重置标记
        if (this.data.skipBasicWeightToast) {
            this.setData({ skipBasicWeightToast: false });
        }

        // 重绘图表
        this.drawCGChart();
    },

    // 绘制CG包线图 - DA42NG (像素级精确复刻参考图)
    drawCGChart() {
        const ctx = wx.createCanvasContext('cgChart');

        // 获取屏幕宽度以自适应
        const sysInfo = wx.getSystemInfoSync();
        const containerPadding = 48 * (sysInfo.windowWidth / 750);
        const width = sysInfo.windowWidth - containerPadding;

        // 边距设置：左侧kg轴，右侧lb轴，上方in轴，下方m轴
        const margin = { left: 40, right: 35, top: 35, bottom: 35 };

        // 参考图分析：Y轴范围1450-2000，共550kg。X轴2.35-2.50，共0.15m
        // 宽高比约0.9以匹配参考图
        const chartWidth = width - margin.left - margin.right;
        const chartHeight = chartWidth * 0.9;
        const height = chartHeight + margin.top + margin.bottom;

        // 异步更新canvas高度
        if (Math.abs((this.data.canvasHeight || 0) - height) > 1) {
            this.setData({ canvasHeight: height }, () => {
                this.drawCGChart();
            });
            return;
        }

        // 精确数据范围 (匹配参考图)
        const minCG = 2.35;
        const maxCG = 2.50;
        const minWeight = 1450;
        const maxWeight = 2000;

        const cgToX = (cg) => margin.left + ((cg - minCG) / (maxCG - minCG)) * chartWidth;
        const weightToY = (weight) => margin.top + chartHeight - ((weight - minWeight) / (maxWeight - minWeight)) * chartHeight;

        // 白色背景
        ctx.setFillStyle('#FFFFFF');
        ctx.fillRect(0, 0, width, height);

        // === 绘制网格线 ===
        ctx.setStrokeStyle('#000000');
        ctx.setLineWidth(0.5);

        // 垂直网格 (每0.05m主网格)
        for (let cg = 2.35; cg <= 2.50 + 0.001; cg += 0.05) {
            const x = cgToX(cg);
            ctx.beginPath();
            ctx.moveTo(x, margin.top);
            ctx.lineTo(x, height - margin.bottom);
            ctx.stroke();
        }

        // 水平网格 (1450, 1500, 1550, ..., 2000)
        const horizontalGridLines = [1450, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900, 1950, 2000];
        horizontalGridLines.forEach(w => {
            const y = weightToY(w);
            ctx.beginPath();
            ctx.moveTo(margin.left, y);
            ctx.lineTo(width - margin.right, y);
            ctx.stroke();
        });

        // 垂直细网格 (每0.01m - 实线正方形表格)
        ctx.setLineWidth(0.3);
        for (let cg = 2.35; cg <= 2.50 + 0.001; cg += 0.01) {
            const x = cgToX(cg);
            ctx.beginPath();
            ctx.moveTo(x, margin.top);
            ctx.lineTo(x, height - margin.bottom);
            ctx.stroke();
        }

        // 加粗 2.40 和 2.45 的竖线
        ctx.setLineWidth(1.5);
        [2.40, 2.45].forEach(cg => {
            const x = cgToX(cg);
            ctx.beginPath();
            ctx.moveTo(x, margin.top);
            ctx.lineTo(x, height - margin.bottom);
            ctx.stroke();
        });

        // === DA42NG CG包线 (精确匹配参考图 - 底部贴1450) ===
        // 参考图分析：
        // 左下角约(2.35, 1450)，斜线到(2.435, 2000)
        // 顶部从(2.435, 2000)到(2.48, 2000)
        // 右边从(2.48, 2000)下降到(2.48, 1700)
        // 然后斜线到约(2.45, 1450)
        // 底部从(2.45, 1450)回到(2.35, 1450)
        const envelope = [
            { cg: 2.35, weight: 1450 },   // 左下 (贴1450)
            { cg: 2.435, weight: 2000 },  // 左上 (斜线)
            { cg: 2.48, weight: 2000 },   // 右上
            { cg: 2.48, weight: 1700 },   // 右侧折点
            { cg: 2.45, weight: 1450 },   // 右下 (斜线, 贴1450)
            { cg: 2.35, weight: 1450 }    // 闭合
        ];

        // 绘制1900kg以上区域的浅灰色填充 (MAM 42-678 扩展区域)
        // 计算1900kg在左斜线上的交点: 从(2.35, 1450)到(2.435, 2000)
        // 斜率: (2000-1450)/(2.435-2.35) = 550/0.085 = 6470.6
        // 1900kg时: cg = 2.35 + (1900-1450)/6470.6 = 2.35 + 0.0696 = 2.4196
        const leftIntersect1900 = 2.35 + (1900 - 1450) / ((2000 - 1450) / (2.435 - 2.35));
        ctx.setFillStyle('rgba(200, 200, 200, 0.3)');
        ctx.beginPath();
        ctx.moveTo(cgToX(leftIntersect1900), weightToY(1900));  // 左边斜线上1900kg点
        ctx.lineTo(cgToX(2.435), weightToY(2000));              // 左上角
        ctx.lineTo(cgToX(2.48), weightToY(2000));               // 右上角
        ctx.lineTo(cgToX(2.48), weightToY(1900));               // 右边1900kg点
        ctx.closePath();
        ctx.fill();

        // 绘制包线边框
        ctx.setStrokeStyle('#000000');
        ctx.setLineWidth(2);
        ctx.beginPath();
        ctx.moveTo(cgToX(envelope[0].cg), weightToY(envelope[0].weight));
        for (let i = 1; i < envelope.length; i++) {
            ctx.lineTo(cgToX(envelope[i].cg), weightToY(envelope[i].weight));
        }
        ctx.stroke();

        // === 1900kg 限制线 (If MAM 42-678) ===
        const y1900 = weightToY(1900);
        ctx.setStrokeStyle('#000000');
        ctx.setLineWidth(0.5);
        ctx.setLineDash([3, 3], 0);
        ctx.beginPath();
        // 从包线斜边开始 (约2.419m)
        ctx.moveTo(cgToX(2.419), y1900);
        ctx.lineTo(cgToX(2.48), y1900);
        ctx.stroke();
        ctx.setLineDash([], 0);

        ctx.setFontSize(7);
        ctx.setFillStyle('#000000');
        ctx.fillText('If MAM 42-678 is carried out', cgToX(2.36), y1900 - 3);

        // === 坐标轴框 ===
        ctx.setStrokeStyle('#000000');
        ctx.setLineWidth(1);
        ctx.beginPath();
        ctx.moveTo(margin.left, margin.top);
        ctx.lineTo(margin.left, height - margin.bottom);
        ctx.lineTo(width - margin.right, height - margin.bottom);
        ctx.lineTo(width - margin.right, margin.top);
        ctx.lineTo(margin.left, margin.top);
        ctx.stroke();

        // === 坐标轴刻度 ===

        // Bottom X Axis (Meter): 2.35, 2.40, 2.45, 2.50
        ctx.setFontSize(10);
        ctx.setTextAlign('center');
        ctx.setFillStyle('#000000');
        for (let cg = 2.35; cg <= 2.50 + 0.001; cg += 0.05) {
            const x = cgToX(cg);
            ctx.beginPath();
            ctx.moveTo(x, height - margin.bottom);
            ctx.lineTo(x, height - margin.bottom + 5);
            ctx.stroke();
            ctx.fillText(cg.toFixed(2), x, height - margin.bottom + 16);
        }
        ctx.fillText('Center of Gravity Position [m]', width / 2, height - 2);

        // Top X Axis (Inches): 92-98
        ctx.beginPath();
        for (let inch = 92; inch <= 98; inch++) {
            const m = inch / 39.3701;
            if (m >= 2.35 && m <= 2.50) {
                const x = cgToX(m);
                ctx.moveTo(x, margin.top);
                ctx.lineTo(x, margin.top - 5);
                ctx.fillText(inch.toString(), x, margin.top - 8);
            }
        }
        ctx.stroke();
        ctx.fillText('Center of Gravity Position [in]', width / 2, margin.top - 20);

        // Left Y Axis (kg): 1450, 1500, 1550, ..., 2000
        ctx.setTextAlign('right');
        ctx.setTextBaseline('middle');
        const leftLabels = [1450, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900, 1950, 2000];
        leftLabels.forEach(w => {
            const y = weightToY(w);
            ctx.beginPath();
            ctx.moveTo(margin.left, y);
            ctx.lineTo(margin.left - 5, y);
            ctx.stroke();
            ctx.fillText(w.toString(), margin.left - 8, y);
        });

        // Right Y Axis (lb): 3300, 3500, 3700, 3900, 4100, 4300
        ctx.setTextAlign('left');
        const rightLabelsLb = [3300, 3500, 3700, 3900, 4100, 4300];
        rightLabelsLb.forEach(lb => {
            const kg = lb * 0.45359237;
            if (kg >= minWeight && kg <= maxWeight) {
                const y = weightToY(kg);
                ctx.beginPath();
                ctx.moveTo(width - margin.right, y);
                ctx.lineTo(width - margin.right + 5, y);
                ctx.stroke();
                ctx.fillText(lb.toString(), width - margin.right + 8, y);
            }
        });

        // Axis Titles
        ctx.save();
        ctx.translate(10, height / 2 + 30);
        ctx.rotate(-Math.PI / 2);
        ctx.setTextAlign('center');
        ctx.fillText('Flight Mass [kg]', 0, 0);
        ctx.restore();

        ctx.save();
        ctx.translate(width - 5, height / 2 + 30);
        ctx.rotate(Math.PI / 2);
        ctx.setTextAlign('center');
        ctx.fillText('Flight Mass [lb]', 0, 0);
        ctx.restore();

        // 绘制 ZFW 和 TOW 点
        const zfwCG = parseFloat(this.data.zfwCG) || 2.39;
        const zfwWeight = parseFloat(this.data.zeroFuelWeight) || 1655;
        const towCG = parseFloat(this.data.towCG) || 2.44;
        const towWeight = parseFloat(this.data.totalWeight) || 1898;

        const zfwX = cgToX(zfwCG);
        const zfwY = weightToY(zfwWeight);
        const towX = cgToX(towCG);
        const towY = weightToY(towWeight);

        // 连线
        ctx.setStrokeStyle('#2979FF');
        ctx.setLineWidth(1.5);
        ctx.setLineDash([3, 3], 0);
        ctx.beginPath();
        ctx.moveTo(zfwX, zfwY);
        ctx.lineTo(towX, towY);
        ctx.stroke();
        ctx.setLineDash([], 0);

        // ZFW和TOW标记 (省略部分重复绘制代码，保持简洁)
        const drawMark = (x, y, color) => {
            ctx.setStrokeStyle(color);
            ctx.setLineWidth(2);
            const size = 4;
            ctx.beginPath();
            ctx.moveTo(x - size, y - size);
            ctx.lineTo(x + size, y + size);
            ctx.moveTo(x + size, y - size);
            ctx.lineTo(x - size, y + size);
            ctx.stroke();
        };

        drawMark(zfwX, zfwY, '#DC2626');
        drawMark(towX, towY, '#2563EB');

        // 标签
        ctx.setFontSize(9);
        ctx.setTextAlign('left');
        ctx.setFillStyle('#DC2626');
        ctx.fillText('ZFW', zfwX + 6, zfwY);
        ctx.setFillStyle('#2563EB');
        ctx.fillText('TOW', towX + 6, towY);

        ctx.draw();
    },

    // CG位置转X坐标 (备用)
    cgToX(cg, width) {
        const minCG = 2.35;
        const maxCG = 2.50;
        const margin = 35;
        const chartWidth = width - margin - 10;
        return margin + ((cg - minCG) / (maxCG - minCG)) * chartWidth;
    },

    // 重量转Y坐标 (备用)
    weightToY(weight, height) {
        const minWeight = 1450;
        const maxWeight = 2000;
        const margin = { top: 15, bottom: 25 };
        const chartHeight = height - margin.top - margin.bottom;
        return margin.top + chartHeight - ((weight - minWeight) / (maxWeight - minWeight)) * chartHeight;
    },

    // 查看大图
    viewChart() {
        wx.canvasToTempFilePath({
            canvasId: 'cgChart',
            success(res) {
                wx.previewImage({
                    current: res.tempFilePath,
                    urls: [res.tempFilePath]
                });
            },
            fail(err) {
                console.error('Failed to export chart image', err);
                wx.showToast({
                    title: '无法放大图片',
                    icon: 'none'
                });
            }
        });
    },

    // 重置数据
    resetData() {
        this.setData({
            temperature: '',
            showDistanceResult: false,
            takeoffRoll: '',
            takeoffDistance: '',
            frontSeat: '',
            rearSeat: '',
            frontBaggage: '',
            cockpitBaggage: '',
            extBaggage: '',
            stdBaggage: '',
            shortBaggage: '',
            deiceFront: '',
            deiceRear: '',
            mainFuel: '',
            auxFuel: ''
        });
        this.calculateWeightBalance();
        wx.showToast({ title: '数据已重置', icon: 'success' });
    },

    // 返回
    goBack() {
        wx.navigateBack();
    }
});
