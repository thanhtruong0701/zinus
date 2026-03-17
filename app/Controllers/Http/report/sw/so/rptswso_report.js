'use strict';
const Helpers = use('Helpers');
const Antl = use('Antl');
const Utils = use('Utils');
const DBService = use('DBService');
var Excel = use('exceljs');
var workbook = new Excel.Workbook();
const ExcelJS = require('exceljs');
const path = require('path');
const AdmZip = require('adm-zip');
// const fs = require('fs')
const JSZip = require('jszip');
const fs = require('fs');

// const { width } = require('pdfkit/js/page');
// const { width, height } = require('pdfkit/js/page');
// const { range } = require('lodash-es');
class rptswso420 {
  //swnk150_packing_list
  async swnk150_packing_list({ request, response, auth }) {
    console.log('Entering swnk150_packing_list');
    try {
      /****************************** Get Param *********************************/
      let { para } = request.get(['para']);
      var item = JSON.parse(para);
      const user = await auth.getUser();
      const p_crt_by = user.USER_ID;
      const p_language = request.header('accept-language', 'ENG');

      var file_nm = [item.P_FILE_NAME_NEW];
      var file_type = '.xlsx';
      var full_nm = file_nm + file_type;
      var file_new = file_nm + p_crt_by + file_type;

      var _store = 'SW_SEL_SWNK150_ORDER';
      var _param = [item.p_company_pk, item.p_AccountCode, item.p_IMPORT_DATE, item.P_DATE_TO, item.p_factory_pk];

      console.log(_store);

      /***************************** Return failed ****************************/
      if (!user) {
        return response.send(Utils.response(false, 'Request failed!', null));
      } else {
        /****************************** Begin call store and write excel *********/
        /********* Call store ********/
        var dt_data = await DBService.callProcCursor(_store, _param, p_language, p_crt_by);
        console.log('dt_data data:', JSON.stringify(dt_data, null, 2));

        /********* Read file excel ********/
        const workbook = new ExcelJS.Workbook();
        var worksheet = workbook.addWorksheet('Packing List');
        console.log('Excel workbook created');

        // Group dữ liệu theo PO và Item
        const groupedData = {};
        dt_data.forEach(item => {
          const key = `${item.PO}-${item.ITEM_ID}-${item.NEXTGEN_PI}`;
          if (!groupedData[key]) {
            groupedData[key] = {
              masterData: {
                MASTER_CUSTOMER: item.MASTER_CUSTOMER,
                ITEM_ID: item.ITEM_ID,
                NEXTGEN_PI: item.NEXTGEN_PI,
                PO: item.PO,
                PO_NO: item.PO_NO,
                ITEM_BC: item.ITEM_BC,
                SIZE_TEM: item.SIZE_TEM,
                ITEM_CODE: item.ITEM_CODE,
                PRODUCT_CODE: item.PRODUCT_CODE,
                TOTAL_QTY: item.TOTAL_QTY
                // totalQty: 0
              },
              details: []
            };
          }
          groupedData[key].details.push(item);
          groupedData[key].masterData.totalQty += parseInt(item.QTY) || 0;
        });

        const groups = Object.values(groupedData);
        console.log(`Processing ${groups.length} groups`);

        // Thiết lập cột width
        setColumnWidths(worksheet);

        // Tạo layout theo template 2x2
        const TEMPLATE_WIDTH = 9; // A đến I
        const TEMPLATE_HEIGHT = 26; // 30 hàng mỗi template
        const VERTICAL_SPACING = 1;

        // Xử lý từng group
        for (let index = 0; index < groups.length; index++) {
          const group = groups[index];

          // Tính toán vị trí dựa trên lưới 2x2
          const pageIndex = Math.floor(index / 4);
          const positionInPage = index % 4;
          const row = Math.floor(positionInPage / 2);
          const col = positionInPage % 2;

          // Tính toán vị trí chính xác
          const startRow = pageIndex * (TEMPLATE_HEIGHT * 2 + VERTICAL_SPACING) + row * (TEMPLATE_HEIGHT + VERTICAL_SPACING) + 1;
          const startCol = col * TEMPLATE_WIDTH + 1;

          console.log(`Creating template ${index + 1} for PO: ${group.masterData.PO} at row ${startRow}, col ${startCol}`);

          await createTemplate(worksheet, group, index + 1, startRow, startCol);
        }

        // Thiết lập in A4
        setupExcelForA4Printing(worksheet, groups.length);

        /********* Print file excel ********/
        const reportFile = Helpers.tmpPath(file_new);
        await workbook.xlsx.writeFile(reportFile);
        console.log('Excel file created successfully');
        return response.attachment(reportFile, file_new);
      }
    } catch (e) {
      console.log(e);
      return response.send(Utils.response(false, e.message, null));
    }

    // ==================== HELPER FUNCTIONS ====================

    function setColumnWidths(worksheet) {
      const columnWidths = {
        A: 1.89,
        B: 5.89,
        C: 8.9,
        D: 7.67,
        E: 5.89,
        F: 8.9,
        G: 7.67,
        H: 8.9,
        I: 1,
        J: 1,
        K: 5.89,
        L: 8.9,
        M: 7.67,
        N: 5.89,
        O: 8.9,
        P: 7.67,
        Q: 8.9
      };
      Object.entries(columnWidths).forEach(([col, width]) => {
        worksheet.getColumn(col).width = width;
      });
    }

    async function createTemplate(worksheet, group, index, startRow, startCol) {
      console.log(`Starting template creation for group ${index}`);

      // Các bước tạo template theo thứ tự
      setCellStyles(worksheet, group, startRow, startCol);
      setRowHeights(worksheet, startRow);
      mergeCells(worksheet, startRow, startCol);
      setBorders(worksheet, startRow, startCol);
      setCellFill(worksheet, startRow, startCol);
      fillHeaderData(worksheet, group, startRow, startCol);
      fillTableData(worksheet, group, startRow, startCol);
      await addQRCode(worksheet, group, startRow, startCol);

      console.log(`Template creation completed for group ${index}`);
    }

    function setCellStyles(worksheet, group, startRow, startCol) {
      // Helper function để convert column letter thành số
      function columnToNumber(col) {
        let result = 0;
        for (let i = 0; i < col.length; i++) {
          result = result * 26 + (col.charCodeAt(i) - 64);
        }
        return result;
      }

      const cellValues = {
        B2: 'Tên Công Ty:',
        E2: 'NEXGEN',
        B3: 'Item Code:',
        E3: group.masterData.ITEM_CODE || 'PNO000266',
        B4: 'Tên Hàng:',
        E4: group.masterData.ITEM_ID || '',
        B5: 'Req. Tracking:',
        E5: group.masterData.NEXTGEN_PI || '',
        H5: group.masterData.SIZE_TEM || 'Size tem',
        B6: 'Order Detail ID:',
        E6: group.masterData.PO_NO || '',
        B7: 'PO:',
        E7: group.masterData.PO || '',
        B8: 'Article/Style:',
        E8: group.masterData.PRODUCT_CODE || '',
        B9: 'Qty:',
        E9: group.masterData.TOTAL_QTY || 0,
        H2: 'line:',
        H9: 'PCS',

        // Table headers
        B10: 'Line#',
        C10: 'Qty',
        D10: 'Note',
        E10: 'Line#',
        F10: 'Qty',
        G10: 'Note',

        // QC Check section
        B22: 'Tên QC Check:',
        B23: 'Màu sắc:          ▭',
        B24: 'Kích thước:     ▭',
        B25: 'Chất lượng:     ▭'
      };

      Object.entries(cellValues).forEach(([cellAddress, value]) => {
        const [col, row] = cellAddress.match(/([A-Z]+)(\d+)/).slice(1);

        const originalRow = parseInt(row);
        const originalCol = columnToNumber(col);

        const newRow = originalRow + startRow - 1;
        const newCol = originalCol + startCol - 1;

        const cell = worksheet.getCell(newRow, newCol);
        cell.value = value;

        if (['B1', 'B2', 'H2'].includes(cellAddress)) {
          cell.font = { bold: true, size: 11, name: 'Arial' };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        } else if (['B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B23', 'E10', 'B10', 'C10', 'D10', 'E10', 'F10', 'G10', 'K10', 'L10', 'M10', 'N10', 'O10', 'P10'].includes(cellAddress)) {
          cell.font = { bold: true, size: 11, name: 'Arial' };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        } else if (['B12', 'C12', 'D12', 'E12', 'F12', 'G12', 'H5'].includes(cellAddress)) {
          cell.font = { bold: true, size: 11, name: 'Arial' };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        } else if (['C6'].includes(cellAddress)) {
          cell.font = { bold: true, size: 11, name: 'Arial', color: { argb: 'FFFF0000' } };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        } else if (['G10'].includes(cellAddress)) {
          cell.font = { bold: true, size: 11, name: 'Arial' };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        } else if (['B24', 'B25', 'B22', 'B23'].includes(cellAddress)) {
          cell.font = { bold: true, size: 11, name: 'Arial' };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        } else if (['E5', 'E9'].includes(cellAddress)) {
          cell.font = { bold: true, size: 11, name: 'Arial', color: { argb: 'FFFF0000' } }; // Màu đỏ
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        } else {
          cell.font = { bold: true, size: 12, name: 'Arial' };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        }
      });
    }

    function setRowHeights(worksheet, startRow) {
      const rowHeights = {
        1: 2,
        2: 23,
        3: 23,
        4: 23,
        5: 23,
        6: 23,
        7: 23,
        8: 23,
        9: 23,
        10: 23,
        11: 23,
        12: 23,
        13: 23,
        14: 23,
        15: 23,
        16: 23,
        17: 23,
        18: 23,
        19: 23,
        20: 23,
        21: 23,
        22: 23,
        23: 23,
        24: 23,
        25: 23,
        26: 23
      };

      Object.entries(rowHeights).forEach(([row, height]) => {
        worksheet.getRow(startRow + parseInt(row) - 1).height = height;
      });
    }

    function mergeCells(worksheet, startRow, startCol) {
      const mergeRanges = ['B2:D2', 'B3:D3', 'B4:D4', 'B5:D5', 'B6:D6', 'B7:D7', 'B8:D8', 'B9:D9', 'E2:G2', 'E3:G3', 'E4:H4', 'E5:G5', 'E6:G6', 'E7:H7', 'E8:H8', 'E9:G9', 'B22:H22', 'B23:F23', 'B24:F24', 'B25:F25', 'H23:H25'];

      mergeRanges.forEach(range => {
        const [start, end] = range.split(':');
        const [startCol1, startRow1] = start.match(/([A-Z]+)(\d+)/).slice(1);
        const [endCol1, endRow1] = end.match(/([A-Z]+)(\d+)/).slice(1);

        const newStartCol = String.fromCharCode(startCol1.charCodeAt(0) + startCol - 1);
        const newEndCol = String.fromCharCode(endCol1.charCodeAt(0) + startCol - 1);
        const newStartRow = parseInt(startRow1) + startRow - 1;
        const newEndRow = parseInt(endRow1) + startRow - 1;

        const newRange = `${newStartCol}${newStartRow}:${newEndCol}${newEndRow}`;

        try {
          worksheet.mergeCells(newRange);
        } catch (error) {
          console.log(`Cannot merge range ${newRange}: ${error.message}`);
        }
      });
    }

    function setBorders(worksheet, startRow, startCol) {
      setRegionBorder(worksheet, startRow + 1, startCol + 1, startRow + 8, startCol + 7, 'medium');
      setRegionBorder(worksheet, startRow + 10, startCol + 1, startRow + 20, startCol + 7, 'medium');

      for (let row = startRow + 10; row <= startRow + 21; row++) {
        for (let col = startCol + 1; col <= startCol + 7; col++) {
          setCellThinBorder(worksheet, row, col);
        }
      }

      for (let row = startRow + 1; row <= startRow + 9; row++) {
        for (let col = startCol + 1; col <= startCol + 7; col++) {
          setCellThinBorder(worksheet, row, col);
        }
      }

      for (let row = startRow + 1; row <= startRow + 9; row++) {
        for (let col = startCol + 1; col <= startCol + 7; col++) {
          setRegionBorder(worksheet, row, col);
        }
      }
    }

    function setRegionBorder(worksheet, fromRow, fromCol, toRow, toCol, style = 'medium') {
      for (let row = fromRow; row <= toRow; row++) {
        for (let col = fromCol; col <= toCol; col++) {
          const cell = worksheet.getCell(row, col);
          cell.border = {
            top: row === fromRow ? { style } : cell.border?.top,
            left: col === fromCol ? { style } : cell.border?.left,
            bottom: row === toRow ? { style } : cell.border?.bottom,
            right: col === toCol ? { style } : cell.border?.right
          };
        }
      }
    }

    function setCellThinBorder(worksheet, row, col) {
      const cell = worksheet.getCell(row, col);
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    }

    function setCellFill(worksheet, startRow, startCol) {
      // Fill header area with light gray
      const rangesToFill = [
        // { start: 'B2', end: 'H10' } // Header information
        // { start: 'B11', end: 'G12' } // Table headers
      ];

      rangesToFill.forEach(range => {
        const { start, end } = range;
        const [startCol1, startRow1] = start.match(/([A-Z]+)(\d+)/).slice(1);
        const [endCol1, endRow1] = end.match(/([A-Z]+)(\d+)/).slice(1);

        const newStartCol = String.fromCharCode(startCol1.charCodeAt(0) + startCol - 1);
        const newEndCol = String.fromCharCode(endCol1.charCodeAt(0) + startCol - 1);
        const newStartRow = parseInt(startRow1) + startRow - 1;
        const newEndRow = parseInt(endRow1) + startRow - 1;

        for (let row = newStartRow; row <= newEndRow; row++) {
          for (let col = newStartCol.charCodeAt(0); col <= newEndCol.charCodeAt(0); col++) {
            const cell = worksheet.getCell(`${String.fromCharCode(col)}${row}`);
            if (['B12', 'C12', 'D12', 'E12', 'F12', 'G12'].includes(`${String.fromCharCode(col - startCol + 66)}12`)) {
              cell.font = { bold: true, size: 11, name: 'Arial' };
              cell.alignment = { vertical: 'middle', horizontal: 'center' };
              cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFE0E0E0' }
              };
            } else {
              cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFF0F0F0' },
                vertical: 'middle',
                horizontal: 'center'
              };
            }
          }
        }
      });
    }

    function fillHeaderData(worksheet, group, startRow, startCol) {
      console.log(`Filling header data for PO: ${group.masterData.PO}`);
    }

    function fillTableData(worksheet, group, startRow, startCol) {
      const { details } = group;
      console.log(`Filling table data with ${details.length} items`);

      const tableStartRow = startRow + 10;
      const maxRowsPerColumn = 11;
      const maxTotalRows = maxRowsPerColumn * 2;
      const dataToProcess = details.slice(0, maxTotalRows);

      dataToProcess.forEach((detail, index) => {
        if (index < maxRowsPerColumn) {
          const row = tableStartRow + index;
          const lineCell = worksheet.getCell(row, startCol + 1);
          lineCell.value = detail.LINE || index + 1;
          lineCell.alignment = { horizontal: 'center', vertical: 'middle' };
          lineCell.font = { bold: true, size: 13, name: 'Arial' };

          const qtyCell = worksheet.getCell(row, startCol + 2);
          qtyCell.value = detail.QTY || 0;
          qtyCell.alignment = { horizontal: 'center', vertical: 'middle' };
          qtyCell.font = { bold: true, size: 13, name: 'Arial' };

          const noteCell = worksheet.getCell(row, startCol + 3);
          noteCell.value = detail.NOTE || '';
          noteCell.alignment = { horizontal: 'center', vertical: 'middle' };
          noteCell.font = { bold: true, size: 13, name: 'Arial' };
        } else {
          const row = tableStartRow + (index - maxRowsPerColumn);

          const lineCell = worksheet.getCell(row, startCol + 4);
          lineCell.value = detail.LINE || index + 1;
          lineCell.alignment = { horizontal: 'center', vertical: 'middle' };
          lineCell.font = { bold: true, size: 13, name: 'Arial' };

          const qtyCell = worksheet.getCell(row, startCol + 5);
          qtyCell.value = detail.QTY || 0;
          qtyCell.alignment = { horizontal: 'center', vertical: 'middle' };
          qtyCell.font = { bold: true, size: 13, name: 'Arial' };

          const noteCell = worksheet.getCell(row, startCol + 6);
          noteCell.value = detail.NOTE || '';
          noteCell.alignment = { horizontal: 'center', vertical: 'middle' };
          noteCell.font = { bold: true, size: 13, name: 'Arial' };
        }
      });

      console.log(`Filled ${Math.min(dataToProcess.length, maxTotalRows)} rows of data`);
    }

    async function addQRCode(worksheet, group, startRow, startCol) {
      try {
        const itemBC = group.details[0]?.ITEM_BC || group.masterData.ITEM_BC || '';
        const qrData = `${itemBC}`; //`${group.masterData.PO}-${itemBC}`;
        const QRCode = require('qrcode');
        console.log(`Creating QR code for: ${qrData}`);
        console.log(`ITEM_BC data: ${itemBC}`);

        if (!qrData || qrData === '-') {
          console.log('No QR data available');
          return;
        }

        const qrBuffer = await QRCode.toBuffer(qrData, {
          type: 'png',
          width: 120,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });

        const workbook = worksheet.workbook;
        const qrImageId = workbook.addImage({
          buffer: qrBuffer,
          extension: 'png'
        });

        const qrStartCol = startCol + 6 - 1; // G column
        const qrStartRow = startRow + 21; // Row 23
        const qrEndCol = startCol + 6.3; // H column
        const qrEndRow = startRow + 24; // Row 25

        worksheet.addImage(qrImageId, {
          tl: { col: qrStartCol, row: qrStartRow },
          br: { col: qrEndCol, row: qrEndRow }
        });

        const qrTextCell = worksheet.getCell(startRow + 22, startCol + 7); // Column I, row 23
        qrTextCell.value = qrData;
        qrTextCell.font = { size: 8, name: 'Arial', bold: true, color: { argb: 'FFFF0000' } };
        qrTextCell.alignment = {
          vertical: 'middle',
          horizontal: 'center',
          textRotation: 90
        };

        // Merge cells để text có không gian hiển thị dọc
        try {
          const textCol = String.fromCharCode(65 + startCol + 7); // Column I
          const mergeRange = `${textCol}${startRow + 22}:${textCol}${startRow + 24}`;
          worksheet.mergeCells(mergeRange);
        } catch (error) {
          console.log('Cannot merge QR text range:', error.message);
        }

        console.log(`QR code added at G${qrStartRow + 1}:H${qrEndRow + 1} for PO: ${group.masterData.PO}`);
        console.log(`QR text displayed vertically: ${qrData}`);
      } catch (error) {
        console.error('Error creating QR code:', error);
      }
    }

    function setupExcelForA4Printing(worksheet, totalTemplates) {
      const startColumn = 'A';
      const endColumn = 'Q';
      const rowsPerPage = 53;
      const totalPages = Math.ceil(totalTemplates / 4);
      const totalRows = totalPages * rowsPerPage;

      // Set print area
      worksheet.pageSetup.printArea = `${startColumn}1:${endColumn}${totalRows}`;

      worksheet.pageSetup.fitToPage = false;
      worksheet.pageSetup.scale = 85;
      worksheet.pageSetup.paperSize = 9; // A4
      worksheet.pageSetup.margins = {
        left: 0,
        right: 0,
        top: 0.2,
        bottom: 0,
        header: 0,
        footer: 0
      };
      worksheet.pageSetup.orientation = 'portrait';
      worksheet.pageSetup.horizontalCentered = true;

      for (let i = rowsPerPage; i < totalRows; i += rowsPerPage) {
        worksheet.getRow(i).addPageBreak();
      }

      console.log('Print Area:', worksheet.pageSetup.printArea);
      console.log('Total Rows:', totalRows);
      console.log('Total Pages:', totalPages);
    }
  }
}

module.exports = rptswso420;
