/**
 * 合作伙伴模型
 * 注意：由于系统重构，此文件实际上是作为兼容层使用，
 * 真正的合作伙伴信息已经移至partnerInfo模型
 */
const { DataTypes } = require('sequelize');
const database = require('../../admPtn/utils/admPtnDb');

const PartnerInfo = require('./ptnMgtInfo');

// 兼容层 - 转发到partnerInfo模型
module.exports = PartnerInfo; 