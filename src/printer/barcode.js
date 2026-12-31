import React from 'react'
import jsBarcode from 'jsbarcode'
import PropTypes from 'prop-types'

function freshBarCode (data, barCodeType = 'CODE128', width, type) {
  try {
    const codeLength = data.length
    let numBars

    // 根据不同的条形码类型设置条数
    switch (barCodeType) {
      case 'CODE128':
      case 'CODE128A':
      case 'CODE128B':
      case 'CODE128C':
        if (type === 'barcode') {
          numBars = codeLength * 7.45 * 2
        } else {
          numBars = codeLength *  7.45
        }
        break
      default:
        numBars = codeLength * 7
    }
    const barWidth = width / numBars
    return barWidth || 1.2
  } catch (e) {
    console.log('不支持的内容')
  }
}

function isValidBarcodeValue (value, format) {
  // 静态打印不会挂载组件，仅默认/CODE128 纯 ASCII 快速放行，其余交给 jsBarcode 校验（保留 FNC1 等合法字符）
  if ((!format || String(format).toUpperCase() === 'CODE128') && !/[\u0080-\uFFFF]/.test(value)) return true
  try {
    jsBarcode({}, value, { format })
    return true
  } catch (e) {
    return false
  }
}

class BarCode extends React.Component {
  barcode = React.createRef()
  state = { invalid: false }

  renderBarcode () {
    const {value, needAutoWidth, type, hideFallbackText, ...rest} = this.props
    if (!value || !this.barcode.current || !isValidBarcodeValue(value, rest.format)) return
    /** jsBarCode的具体options前往：
     * https://blog.csdn.net/shencailing/article/details/122101956
     */
    let width = rest.width
    console.log(needAutoWidth)
    if (needAutoWidth) {
      width = freshBarCode(value, 'CODE128', Number(rest.svgWidth.replace('px', '')), type)
    }
    try {
      jsBarcode(this.barcode.current, value, {
        format: 'CODE128',
        ...rest,
        margin: 0,
        height: rest.height + 'px',
        width,
      })
    } catch (e) {
      if (!this.state.invalid) this.setState({ invalid: true })
    }
  }

  componentDidMount () {
    this.renderBarcode()
  }

  // 改变尺寸之后重新生成
  componentDidUpdate (prevProps) {
    const {value, height, svgWidth, needAutoWidth, type, format} = this.props
    if (prevProps.value !== value || prevProps.format !== format) {
      if (this.state.invalid) {
        this.setState({ invalid: false }, () => this.renderBarcode())
      } else {
        this.renderBarcode()
      }
      return
    }
    if (!prevProps.needResize) return
    if (!this.barcode.current || !isValidBarcodeValue(value, format)) return
    if (prevProps.height !== height || prevProps.svgWidth !== svgWidth) {
      let width = this.props.width
      if (needAutoWidth) {
        width = freshBarCode(value, 'CODE128', Number(svgWidth.replace('px', '')) || 70, type)
      }

      try {
        jsBarcode(this.barcode.current, value, {
          ...this.props,
          width,
          height: height + 'px',
        })
      } catch (e) {
        if (!this.state.invalid) this.setState({ invalid: true })
      }
    }
  }

  render () {
    // 可设置条形码的宽高
    const {dataName, value, height = '', format, hideFallbackText} = this.props
    if (!value) return null
    if (this.state.invalid || !isValidBarcodeValue(value, format)) {
      return hideFallbackText ? null : <div data-name={dataName}>{value}</div>
    }
    return <div style={{width: '100%', maxWidth: '100%', height: '100%'}}>
      <svg
        data-name={dataName}
        ref={this.barcode}
        height={height}
        style={{
          height: height + 'px'
        }}
      />
    </div>
  }
}

BarCode.propTypes = {
  value: PropTypes.string,
  dataName: PropTypes.string,
  needResize: PropTypes.bool,
  hideFallbackText: PropTypes.bool
}

export default BarCode
