
import { Transaction } from '@/types/transaction';

// Ez egy mock service, később cserélhető valódi API hívásokra
class TransactionService {
  private static transactions: Transaction[] = [
    { 
      id: "TRX-001", 
      type: "income", 
      amount: 250000, 
      currency: "HUF", 
      method: "bank_transfer", 
      description: "Szolgáltatási díj", 
      status: "completed", 
      timestamp: "2023-06-14" 
    },
    { 
      id: "TRX-002", 
      type: "expense", 
      amount: 120000, 
      currency: "HUF", 
      method: "bank_transfer", 
      description: "Irodabérlet", 
      status: "completed", 
      timestamp: "2023-06-10" 
    },
    { 
      id: "TRX-003", 
      type: "expense", 
      amount: 45000, 
      currency: "HUF", 
      method: "bank_transfer", 
      description: "Szoftver licenc", 
      status: "completed", 
      timestamp: "2023-06-08" 
    },
    { 
      id: "TRX-004", 
      type: "income", 
      amount: 180000, 
      currency: "HUF", 
      method: "paypal", 
      description: "Tanácsadási díj", 
      status: "pending", 
      timestamp: "2023-06-05" 
    },
    { 
      id: "TRX-005", 
      type: "expense", 
      amount: 78000, 
      currency: "HUF", 
      method: "cash", 
      description: "Eszközbeszerzés", 
      status: "completed", 
      timestamp: "2023-06-01" 
    },
  ];

  static getAll(): Promise<Transaction[]> {
    return Promise.resolve([...this.transactions]);
  }

  static getSummary() {
    const income = this.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = this.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = this.transactions
      .reduce((sum, t) => t.type === 'income' ? sum + t.amount : sum - t.amount, 0);

    const pending = this.transactions
      .filter(t => t.status === 'pending')
      .reduce((sum, t) => t.type === 'income' ? sum + t.amount : sum, 0);

    return {
      income,
      expense,
      balance,
      pending
    };
  }

  static create(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
    const newTransaction = {
      ...transaction,
      id: `TRX-${String(this.transactions.length + 1).padStart(3, '0')}`
    };
    this.transactions.unshift(newTransaction);
    return Promise.resolve(newTransaction);
  }

  static delete(id: string): Promise<boolean> {
    const initialLength = this.transactions.length;
    this.transactions = this.transactions.filter(t => t.id !== id);
    return Promise.resolve(this.transactions.length !== initialLength);
  }
}

export default TransactionService;
