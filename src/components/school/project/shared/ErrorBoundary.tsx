'use client'

import { Component } from 'react'

interface Props {
  children: React.ReactNode
  fallback?: React.ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center h-full p-8">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
            <span className="text-[#991B1B] text-xl">!</span>
          </div>
          <p className="text-sm font-bold text-[#57534E] mb-1">문제가 발생했습니다</p>
          <p className="text-[11px] text-[#8C877E] mb-4 text-center max-w-md">
            {this.state.error?.message || '알 수 없는 오류'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 rounded-xl bg-[#FAF9F6] hover:bg-[#FAF9F6] text-[#57534E] text-xs font-bold transition-colors border border-[#E6E2D9]"
          >
            다시 시도
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
