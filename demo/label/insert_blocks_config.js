import i18next from '../../locales'

const insertBlocksConfig = [
  { value: '', text: i18next.t('文本') },
  { value: 'line', text: i18next.t('线条') },
  { value: 'order_qrcode', text: i18next.t('订单溯源二维码') },
  { value: 'qrcode', text: i18next.t('商品溯源二维码') },
  { value: 'barcode', text: i18next.t('验货条形码') },
  { value: 'package_id_qrcode', text: i18next.t('验货二维码') },
  { value: 'image', text: i18next.t('图片') },
  { value: 'diycode', text: i18next.t('自定义编码条形码') },
  { value: 'diyqrcode', text: i18next.t('自定义二维码') },
  // 包含订单ID的验货二维码
  { value: 'package_order_qrcode', text: i18next.t('验货二维码') },
  { value: 'rack_qrcode', text: i18next.t('仓位二维码') },
  {
    value: 'inbound_qrcode',
    text: i18next.t('入库验收二维码'),
    tip: '该二维码用于仓储PDA扫描验货入库场景。支持正常采购入库流程、供应商代分拣采购入库流程。'
  },
  {
    value: 'inbound_barcode',
    text: i18next.t('入库验收条形码'),
    tip: '该条形码用于仓储PDA扫描验货入库场景。支持正常采购入库流程、供应商代分拣采购入库流程。'
  }
]

export default insertBlocksConfig
