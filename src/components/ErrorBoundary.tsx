import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card dz">
          <h2>⚠️ {this.props.fallbackTitle || 'ไม่สามารถแสดงส่วนนี้ได้ชั่วคราว'}</h2>
          <div className="alert">
            <div className="font-bold mb-1">รายละเอียดข้อผิดพลาด:</div>
            <div className="break-words text-[12px]">{this.state.message}</div>
          </div>
          <button
            type="button"
            className="b2 nolk mt-2"
            onClick={() => this.setState({ hasError: false, message: '' })}
          >
            🔄 ลองโหลดใหม่
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
