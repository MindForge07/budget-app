import Papa from 'papaparse';

export interface ParsedTransaction {
  date: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  originalData: any;
}

// 微信账单解析
export function parseWeChatBill(csvContent: string): ParsedTransaction[] {
  const result = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
  const transactions: ParsedTransaction[] = [];

  result.data.forEach((row: any) => {
    // 微信账单常用字段映射
    const transactionTime = row['交易时间'] || row['时间'];
    const type = row['收/支'] || row['收支类型'];
    const amount = row['金额(元)'] || row['金额'];
    const category = row['交易类型'] || row['分类'];
    const description = row['交易对方'] || row['备注'] || row['摘要'];
    const status = row['当前状态'] || row['状态'];

    if (!transactionTime || !amount) return;

    // 只处理成功的交易
    if (status && !status.includes('成功') && !status.includes('支付成功') && !status.includes('已入账')) {
      return;
    }

    let amountNum = parseFloat(String(amount).replace(/[^0-9.-]/g, ''));
    let txType: 'income' | 'expense' = 'expense';

    if (type === '收入' || type === '收' || (amountNum < 0 && type !== '支出' && type !== '支')) {
      txType = 'income';
      if (amountNum < 0) amountNum = -amountNum;
    } else if (type === '支出' || type === '支') {
      txType = 'expense';
      if (amountNum < 0) amountNum = -amountNum;
    }

    if (amountNum <= 0) return;

    transactions.push({
      date: transactionTime.split(' ')[0],
      amount: amountNum,
      type: txType,
      category: category || '其他',
      description: description || '',
      originalData: row
    });
  });

  return transactions;
}

// 支付宝账单解析
export function parseAlipayBill(csvContent: string): ParsedTransaction[] {
  const result = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
  const transactions: ParsedTransaction[] = [];

  result.data.forEach((row: any) => {
    // 支付宝账单常用字段映射
    const transactionTime = row['交易时间'] || row['日期'];
    const type = row['收/支'] || row['交易类型'];
    const amount = row['金额'] || row['金额(元)'];
    const category = row['交易分类'] || row['分类'];
    const description = row['交易对方'] || row['商品说明'] || row['备注'];
    const status = row['交易状态'];

    if (!transactionTime || !amount) return;

    // 只处理成功的交易
    if (status && status !== '交易成功' && status !== '成功') {
      return;
    }

    let amountNum = parseFloat(String(amount).replace(/[^0-9.-]/g, ''));
    let txType: 'income' | 'expense' = 'expense';

    if (type === '收入' || type === '收' || (amountNum < 0 && type !== '支出' && type !== '支')) {
      txType = 'income';
      if (amountNum < 0) amountNum = -amountNum;
    } else if (type === '支出' || type === '支') {
      txType = 'expense';
      if (amountNum < 0) amountNum = -amountNum;
    }

    if (amountNum <= 0) return;

    transactions.push({
      date: transactionTime.split(' ')[0],
      amount: amountNum,
      type: txType,
      category: category || '其他',
      description: description || '',
      originalData: row
    });
  });

  return transactions;
}

// 自动识别账单类型并解析
export function parseBillAuto(csvContent: string): { type: 'wechat' | 'alipay' | 'unknown', transactions: ParsedTransaction[] } {
  const firstLine = csvContent.split('\n')[0];
  
  // 判断是否为微信账单
  if (firstLine.includes('微信') || firstLine.includes('交易时间') && (firstLine.includes('收/支') || firstLine.includes('收支类型'))) {
    return { type: 'wechat', transactions: parseWeChatBill(csvContent) };
  }
  
  // 判断是否为支付宝账单
  if (firstLine.includes('支付宝') || firstLine.includes('交易时间') && firstLine.includes('交易分类')) {
    return { type: 'alipay', transactions: parseAlipayBill(csvContent) };
  }

  // 尝试两种解析方式
  const wechatResult = parseWeChatBill(csvContent);
  const alipayResult = parseAlipayBill(csvContent);
  
  if (wechatResult.length > alipayResult.length) {
    return { type: 'wechat', transactions: wechatResult };
  } else if (alipayResult.length > 0) {
    return { type: 'alipay', transactions: alipayResult };
  }
  
  return { type: 'unknown', transactions: [] };
}
