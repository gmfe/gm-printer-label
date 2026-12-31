import React from 'react'
import PropTypes from 'prop-types'
import classNames from 'classnames'
import { observer } from 'mobx-react'
import { getStyleWithDiff, dispatchMsg, template, miniAppLink } from '../util'
import TableType from './components/table_type'
import BarCode from './barcode'
import QrCode from './qrcode'
import _ from 'lodash'

@observer
class Block extends React.Component {
  dragBlock = React.createRef(null)
  handleChangeDebounce = null
  constructor(props) {
    super(props)
    this.state = {
      clientX: null,
      clientY: null,
      isEdit: false,
    }
  }

  handleDragStart = ({ clientX, clientY }) => {
    const { index } = this.props

    this.setState({
      clientX,
      clientY,
    })

    window.document.dispatchEvent(
      new window.CustomEvent('gm-printer-label-select', {
        detail: {
          selected: index,
        },
      })
    )
  }

  handleDragEnd = ({ clientX, clientY }) => {
    const { config } = this.props
    const diffX = clientX - this.state.clientX
    const diffY = clientY - this.state.clientY

    const style = getStyleWithDiff(config.style, diffX, diffY)

    dispatchMsg('gm-printer-label-block-style-set', {
      style,
    })
  }

  handleClick = () => {
    const { index } = this.props

    dispatchMsg('gm-printer-label-select', {
      selected: index,
    })
  }

  handleDoubleClick = () => {
    const {
      config: { type },
    } = this.props
    if (!type || type === 'text') {
      this.setState(
        {
          isEdit: true,
        },
        () => {
          // eslint-disable-next-line no-unused-expressions
          this.refEdit?.focus?.()
        }
      )
    }
  }

  handleEditBlur = () => {
    this.setState({
      isEdit: false,
    })
  }

  handleText = (e) => {
    dispatchMsg('gm-printer-label-block-text-set', {
      text: e.target.value,
    })
  }

  /** TODO: 鼠标移动事件 */
  handleMouseMove = (e) => {
    e.persist()
    if (!this.handleChangeDebounce) {
      this.handleChangeDebounce = _.debounce(this.handleChange, 200)
    }
    this.handleChangeDebounce(e)
  }

  /** TODO: 拖拉设置条形码宽高 */
  handleChange = (e) => {
    const ref = this.dragBlock.current
    const rect = ref.getBoundingClientRect()
    const diffX_r = Math.abs(e.nativeEvent.clientX - rect.right)
    const isActive = ref.classList.contains('gm-printer-resize-active')
    console.log('diffX_r', diffX_r, ref.classList)
    if (diffX_r < 20 && !isActive) {
      ref.classList.add('gm-printer-resize-active')
      return
    }

    if (isActive) {
      ref.classList.remove('gm-printer-resize-active')
    }
  }

  render() {
    const {
      index,
      selected,
      config: {
        type,
        text,
        qrcode,
        order_qrcode,
        style,
        barcode,
        in_stock_barcode,
        barcode_69,
        spec_barcode,
        package_id_qrcode,
        diycode,
        url,
        fieldType,
        fieldKey,
        production_barcode,
        new_production_barcode,
        merchandise_trace_qrcode,
        verification_qrcode,
        rack_barcode,
        rack_qrcode,
        customer_barcode,
        customized_qrcode,
        delivery_qrcode,
        package_order_qrcode,
        package_barcode,
        split_package_qrcode,
        sku_security_qrcode,
        inbound_qrcode,
        inbound_barcode,
      },
      data,
      config,
      className,
      isStation,
      doublePage,
      isLongType,
      prefixUrl,
      ...rest
    } = this.props
    const { isEdit } = this.state
    let content = null
    /** 如果prefixUrl === null 那就没有前缀链接 */
    let linkUrl = ''
    if (typeof prefixUrl === 'undefined') {
      linkUrl = miniAppLink
    } else if (prefixUrl) {
      linkUrl = prefixUrl
    }

    if (!type || type === 'text') {
      if (fieldType === 'table') {
        // 字段类型为表格
        content = (
          <TableType
            data={data[fieldKey]}
            data-name={index}
            style={{ width: '100%', height: '100%' }}
          />
        )
      } else {
        /** 渲染一个html */
        const value = text.split(':')?.[1]
        const isHtml = value && value.indexOf('_html') !== -1
        content = isHtml ? (
          <div dangerouslySetInnerHTML={{ __html: template(value, data) }}/>
        ) : (
          template(text, data)
        )
      }
    } else if (type === 'line') {
      content = null
    } else if (type === 'qrcode') {
      content = isStation ? (
        <QrCode
          value={linkUrl + template(qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-qrcode={template(qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='商品溯源'
        />
      )
    } else if (type === 'order_qrcode') {
      content = isStation ? (
        <QrCode
          value={linkUrl + template(order_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-orderQrcode={template(order_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='订单溯源'
        />
      )
    } else if (type === 'merchandise_trace_qrcode') {
      content = isStation ? (
        <QrCode
          value={linkUrl + template(merchandise_trace_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-traceqrcode={template(merchandise_trace_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='商品溯源二维码'
        />
      )
    } else if (type === 'verification_qrcode') {
      content = isStation ? (
        <QrCode
          value={linkUrl + template(verification_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-verificationqrcode={template(verification_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='验收二维码'
        />
      )
    } else if (type === 'barcode') {
      content = isStation ? (
        <>
          <BarCode
            hideFallbackText
            needResize
            needAutoWidth
            type={type}
            value={template(barcode, data)}
            textMargin={0}
            margin={0}
            height={parseInt(style.height) - 14}
            width={2}
            displayValue={false}
            svgWidth={style.width || '165px'}
            dataName={barcode}
            background='transparent'
          />
          <div style={{ marginLeft: '50px' }}>{template(barcode, data)}</div>
        </>
      ) : (
        <div
          data-packagecode='验货条形码'
          data-name={index}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-packagecode={template(barcode, data)}
            // 需要减去14才能打印出正确高度
            data-height={parseInt(style.height) - 14}
            data-name={index}
            id={`package${template(barcode, data)}`}
          />
        </div>
      )
    } else if (type === 'barcode_69') {
      content = isStation ? (
        <div style={{ display: 'inline-block', textAlign: 'center' }}>
          <BarCode
            needResize
            value={template(barcode_69, data)}
            textMargin={0}
            margin={0}
            height={parseInt(style.height) - 14}
            width={1}
            displayValue={false}
            dataName={barcode_69}
            background='transparent'
          />
          <div>{template(barcode_69, data)}</div>
        </div>
      ) : (
        <div
          data-barcode69='采购规格69码'
          data-name={index}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-barcode69={template(barcode_69, data)}
            // 需要减去14才能打印出正确高度
            data-height={parseInt(style.height) - 14}
            data-name={index}
            id={`barcode69${template(barcode_69, data)}`}
          />
        </div>
      )
    } else if (type === 'spec_barcode') {
      content = isStation ? (
        <div style={{ display: 'inline-block', textAlign: 'center' }}>
          <BarCode
            needResize
            value={template(spec_barcode, data)}
            textMargin={0}
            margin={0}
            height={parseInt(style.height) - 14}
            width={1}
            displayValue={false}
            dataName={spec_barcode}
            background='transparent'
          />
          <div>{template(spec_barcode, data)}</div>
        </div>
      ) : (
        <div
          data-specbarcode='采购规格条码'
          data-name={index}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-specbarcode={template(spec_barcode, data)}
            // 需要减去14才能打印出正确高度
            data-height={parseInt(style.height) - 14}
            data-name={index}
            id={`specbarcode${template(spec_barcode, data)}`}
          />
        </div>
      )
    } else if (type === 'in_stock_barcode') {
      content = isStation ? (
        <BarCode
          value={template(in_stock_barcode, data)}
          textMargin={0}
          margin={0}
          height={parseInt(style.height) - 14}
          width={2}
          displayValue={false}
          dataName={in_stock_barcode}
          background='transparent'
        />
      ) : (
        <div
          data-instockcode='入库条码'
          data-name={index}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-instockcode={template(in_stock_barcode, data)}
            // 需要减去14才能打印出正确高度
            data-height={parseInt(style.height) - 14}
            data-name={index}
            id={`instock${template(in_stock_barcode, data)}`}
          />
        </div>
      )
    } else if (type === 'production_barcode') {
      content = isStation ? (
        <BarCode
          value={template(production_barcode, data)}
          textMargin={0}
          margin={0}
          height={parseInt(style.height) - 14}
          width={doublePage ? 2.4 : 1.2}
          displayValue={false}
          dataName={production_barcode}
          background='transparent'
        />
      ) : (
        <div
          data-productionbarcode={template(production_barcode, data)}
          data-name={index}
          // 内标里叫做"PDA出入库条码"
          data-title={'PDA出入库条码'}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-productionbarcode={template(production_barcode, data)}
            // 需要减去14才能打印出正确高度
            data-doublepage={doublePage}
            data-height={parseInt(style.height) - 14}
            data-name={index}
            id={`production${template(production_barcode, data)}`}
          />
        </div>
      )
    } else if (type === 'new_production_barcode') {
      // 判断是否是69码
      const reg = /^69[0-9]{11}$/
      const is69 = reg.test(template(new_production_barcode, data))
      content = isStation ? (
        <BarCode
          data-newproductionbarcode={template(new_production_barcode, data)}
          value={template(new_production_barcode, data)}
          textMargin={0}
          margin={0}
          height={parseInt(style.height) - 14}
          width={doublePage ? 2.4 : 1.2}
          displayValue={is69}
          format={is69 ? 'EAN13' : undefined}
          dataName={new_production_barcode}
          background='transparent'
        />
      ) : (
        <div
          data-newproductionbarcode={template(new_production_barcode, data)}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-newproductionbarcode={template(new_production_barcode, data)}
            // 需要减去14才能打印出正确高度
            data-doublepage={doublePage}
            data-height={parseInt(style.height) - 14}
            data-format={is69 ? 'EAN13' : undefined}
            displayValue={is69}
            data-name={index}
            id={`newproduction${template(new_production_barcode, data)}`}
          />
        </div>
      )
    } else if (type === 'package_id_qrcode') {
      content = isStation ? (
        <QrCode
          value={template(package_id_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-packageqrcode={template(package_id_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='验货二维码'
        />
      )
    } else if (type === 'diycode') {
      content = isStation ? (
        <>
          <BarCode
            hideFallbackText
            value={template(diycode, data)}
            textMargin={0}
            margin={0}
            height={35}
            width={2}
            displayValue={false}
            dataName={'diycode'}
            background='transparent'
          />
          <div style={{ marginLeft: '50px' }}>{template(diycode, data)}</div>
        </>
      ) : (
        <div
          data-diycode='自定义编码条形码'
          data-name={index}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-diycode={template(diycode, data)}
            // 需要减去14才能打印出正确高度
            data-height={parseInt(style.height) - 14}
            data-name={index}
            id={`package${template(diycode, data)}`}
          />
        </div>
      )
    } else if (type === 'diyqrcode') {
      content = isStation ? (
        <QrCode value={template(text, data)} size={parseInt(style.height)}/>
      ) : (
        <div
          data-diyqrcode={template(text, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='自定义二维码'
        />
      )
    } else if (type === 'delivery_qrcode') {
      content = isStation ? (
        <QrCode
          value={template(delivery_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-deliveryqrcode={template(delivery_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='配送单二维码'
        />
      )
    } else if (type === 'sku_security_qrcode') {
      content = isStation ? (
        <QrCode
          value={`${linkUrl}${template(sku_security_qrcode, data)}`}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-skusecuritycode={template(sku_security_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='单品溯源二维码'
        />
      )
    } else if (type === 'image') {
      content = (
        <img
          src={url}
          data-width={style.width}
          data-height={style.height}
          style={{ width: '100%', height: '100%' }}
          data-name={index}
        />
      )
    } else if (type === 'rack_barcode') {
      /** 浏览器端的货位标签打印 */
      content = (
        <BarCode
          needResize
          needAutoWidth
          value={template(rack_barcode, data)}
          // textAlign='center'
          textMargin={0}
          margin={0}
          height={parseInt(style.height)}
          width={2}
          svgWidth={style.width}
          // font={rack_barcode}
          displayValue={false}
          dataName={rack_barcode}
          background='transparent'
        />
      )
    } else if (type === 'rack_qrcode') {
      /** 仓位二维码，内容与仓位条形码一致（warehouse_rack_id），不加链接前缀 */
      content = isStation ? (
        <QrCode
          value={template(rack_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-rackqrcode={template(rack_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='仓位二维码'
        />
      )
    } else if (type === 'inbound_qrcode') {
      /** 入库验收二维码，码值为整串 INBOUND:<规格ID>:<订单号>，不加前缀 */
      content = isStation ? (
        <QrCode
          value={template(inbound_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-inboundqrcode={template(inbound_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='入库验收二维码'
        />
      )
    } else if (type === 'inbound_barcode') {
      /** 入库验收条形码，码值为整串 INBOUND:<规格ID>:<订单号>，不加前缀 */
      content = isStation ? (
        <>
          <BarCode
            needResize
            value={template(inbound_barcode, data)}
            textMargin={0}
            margin={0}
            height={parseInt(style.height) - 14}
            width={1}
            displayValue={false}
            dataName={inbound_barcode}
            background='transparent'
          />
          <div style={{ marginLeft: '50px' }}>
            {template(inbound_barcode, data)}
          </div>
        </>
      ) : (
        <div
          data-inboundbarcode='入库验收条形码'
          data-name={index}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-inboundbarcode={template(inbound_barcode, data)}
            // 需要减去14才能打印出正确高度
            data-height={parseInt(style.height) - 14}
            data-name={index}
            id={`inboundbarcode${template(inbound_barcode, data)}`}
          />
        </div>
      )
    } else if (type === 'customer_barcode') {
      content = (
        <BarCode
          needResize
          needAutoWidth
          value={template(customer_barcode, data)}
          textMargin={0}
          margin={0}
          height={parseInt(style.height)}
          width={doublePage ? 2.4 : 1.2}
          svgWidth={style.width || '180px'}
          displayValue={false}
          dataName={customer_barcode}
          background='transparent'
        />
      )
    } else if (type === 'package_order_qrcode') {
      content = isStation ? (
        <QrCode
          value={template(package_order_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-packageorderqrcode={template(package_order_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='验货二维码'
        />
      )
    } else if (type === 'customized_qrcode') {
      content = isStation ? (
        <QrCode
          value={template(customized_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-customizedqrcode={template(customized_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='客户信息二维码'
        />
      )
    } else if (type === 'package_barcode') {
      content = isStation ? (
        <>
          <BarCode
            hideFallbackText
            needResize
            needAutoWidth
            type={type}
            value={template(package_barcode, data)}
            textMargin={0}
            margin={0}
            height={parseInt(style.height) - 14}
            width={2}
            displayValue={false}
            svgWidth={style.width || '165px'}
            dataName={package_barcode}
            background='transparent'
          />
          <div style={{ marginLeft: '50px' }}>
            {template(package_barcode, data)}
          </div>
        </>
      ) : (
        <div
          data-packagecode='分包条形码'
          data-name={index}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            style={{ height: '100%', width: '100%' }}
            data-packagecode={template(package_barcode, data)}
            // 需要减去14才能打印出正确高度
            data-height={parseInt(style.height) - 14}
            data-name={index}
            id={`package${template(package_barcode, data)}`}
          />
        </div>
      )
    } else if (type === 'split_package_qrcode') {
      content = isStation ? (
        <QrCode
          value={template(split_package_qrcode, data)}
          size={parseInt(style.height)}
        />
      ) : (
        <div
          data-packageorderqrcode={template(split_package_qrcode, data)}
          data-width={style.width}
          data-height={style.height}
          data-name={index}
          style={{ width: '100%', height: '100%' }}
          data-placeholder='分包二维码'
        />
      )
    }
    const active = index === selected
    const blockStyle =
      isStation && (type === 'barcode_69' || type === 'spec_barcode')
        ? { ...style, width: 'max-content' }
        : style

    return (
      <div
        {...rest}
        style={blockStyle}
        className={classNames(
          'gm-printer-label-block',
          `gm-printer-label-block-type-${type}`,
          className,
          {
            'gm-printer-label-long-block': isLongType && config?.hasInlineBlock,
            'gm-printer-label-padding': isLongType,
            active,
          }
        )}
        draggable
        ref={this.dragBlock}
        onDragStart={this.handleDragStart}
        onDragEnd={this.handleDragEnd}
        onClick={this.handleClick}
        onDoubleClick={this.handleDoubleClick}
        /** TODO: 拖拉设置条形码宽高 */
        // onMouseMove={this.handleMouseMove}
        data-name={index}
      >
        {content}
        {(!type || type === 'text') && active && isEdit && (
          <textarea
            ref={(ref) => (this.refEdit = ref)}
            className='gm-printer-label-block-text-edit'
            value={text}
            onChange={this.handleText}
            onBlur={this.handleEditBlur}
          />
        )}
      </div>
    )
  }
}

Block.propTypes = {
  index: PropTypes.number.isRequired,
  config: PropTypes.object.isRequired,
  data: PropTypes.object.isRequired,
  selected: PropTypes.number,
  isStation: PropTypes.bool,
  doublePage: PropTypes.bool,
}

export default Block
