<!-- ================================================================= BEGIN DESIGN LAYOUT======================================================================================= -->
<template>
  <v-container fluid class="py-0 px-1" v-resize="onResize">
    <v-row no-gutters>
      <v-col cols="12">
        <v-card id="panelSearch" outlined class="mb-2">
          <v-row align="center" class="px-2">
            <v-container fluid class="">
              <v-row dense align="center" justify="space-between">
                <v-col cols="2">
                  <BaseSelect :label="$t('Factory')" v-model="selectedCompany" :lstData="companyList" item-text="NAME" item-value="CODE" @change="" />
                </v-col>
                <v-col cols="1">
                  <BaseDatePicker start v-model="dt_scan" :label="$t('date_from')" default> </BaseDatePicker>
                </v-col>
                <v-col cols="1">
                  <BaseDatePicker start v-model="dt_to" :label="$t('date_to')" default> </BaseDatePicker>
                </v-col>
                <v-col cols="1">
                  <BaseInput v-model="txt_search_rfid_cd" :label="$t('search_order')" @keyPressEnter="onSearch()" />
                </v-col>

                <v-col cols="3">
                  <GwImportExcelFile :label="$t('import_po')" :impTempFile="'report/sw/10/rpt_swfx020_packing_nike_other.xlsx'" :impProc="'SW_PRO_SWFX020_ORDER_NOCACHE'" :impStartRow="2" :impEndCol="11" :impAddParam="[this.dt_scan.replace('-', ''), selectedCompany]" @onAfterImport="onAfterImport"> </GwImportExcelFile>

                  <!--BaseInput
                    v-model="txt_input_rfid_scan"
                    :label="$t('scan_rfid_cd')"
                    @keyPressEnter="onSaveScanRFID1()"
                  /-->
                </v-col>
                <v-col cols="2">
                  <div class="d-flex align-center justify-end">
                    <BaseButton btn_type="icon" icon_type="search" :btn_text="$t('search')" :disabled="false" @onclick="onSearch()" />
                    <v-col cols="1" style="margin-top: -4px">
                      <v-btn icon tile color=" error" v-on="on" :disabled="isProcessing" @click="OnDeleteMaster">
                        <v-icon>mdi-trash-can</v-icon>
                      </v-btn>
                    </v-col>
                    <!-- <BaseButton btn_type="icon" icon_type="new" :btn_text="$t('new')"
                                            :disabled="false" @onclick="onAdd()" />
                                        <BaseButton btn_type="icon" icon_type="save" :btn_text="$t('save')"
                                            :disabled="false" @onclick="onSave()" />
                                        <BaseButton btn_type="icon" icon_type="delete" :btn_text="$t('delete')"
                                            :disabled="false" @onclick="onDelete()" /> -->

                    <!-- <GwFlexBox colspan="4" align-self="center" justify="end">
                      <BaseButton :btn_text="$t('download_excel')" :disabled="isProcessing" :loading="isProcessing"
                        @onclick="downloadExcel" />

                      <BaseButton :btn_text="$t('packing_list')" :disabled="isProcessing" :loading="isProcessing" @onclick="onPacking_list" / @cellClickData="onCellClickDataGrid1"-->
                  </div>
                </v-col>
                <v-col cols="2">
                  <div class="d-flex align-center justify-end">
                    <!-- <BaseSelect outlined :label="$t('printer')" item-value="CODE" item-text="CODE_NM"
                      :lstData="printerList" v-model="selectedPrinter" /> -->
                    <!-- <GwFlexBox colspan="4" align-self="center" justify="end">
                      <BaseButton :btn_text="$t('set_printer')" :disabled="isProcessing" :loading="isProcessing"
                        @onclick="OnSetPrinter" />
                    </GwFlexBox>
                    <GwFlexBox colspan="4" align-self="center" justify="end">
                      <BaseButton :btn_text="$t('Process-STT')" :disabled="isProcessing" :loading="isProcessing"
                        @onclick="setProcessSTT" />
                    </GwFlexBox> -->
                    <!--v-tooltip bottom>
                      <template v-slot:activator="{ on }">
                        <v-btn icon tile color="error" v-on="on" :disabled="isProcessing" @click="OnDeleteMaster">
                          <v-icon>mdi-trash-can</v-icon>
                        </v-btn>
                      </template>
<span>{{ $t('Delete') }}</span>
</v-tooltip-->
                    <GwFlexBox colspan="4" align-self="center" justify="end">
                      <BaseButton icon_type="excel" :btn_text="$t('parking_list_QR')" :disabled="isProcessing" @onclick="handleReport()" />
                    </GwFlexBox>
                  </div>
                </v-col>
              </v-row>
            </v-container>
          </v-row>
        </v-card>
        <v-card>
          <!--:header="headersColor" sel_procedure="SW_SEL_SW20030_4_NOCACHE" :filter_paras="[P_BRANDGROUP, P_ORDERDATE, P_ORDERNO]" :filterRow="true" select_mode="Multiple" 
	:auto_load="false" :max_height="gridHeight2 - 35 - 16" @cellClickData="onCellClickDataGrid2" /-->

          <v-row align="center" no-gutters>
            <DataGridView ref="grdTags" :header="grdHeader" sel_procedure="SW_SEL_SWFX020_ORDER_NOCACHE" :multiselect="true" :headertype="1" :filter_paras="[this.selectedCompany, this.dt_scan, this.dt_to, this.txt_search_rfid_cd]" :filterRow="true" select_mode="Multiple" :height="gridHeight" upd_procedure="SW_UPD_SWNK140_NOCACHE" :editable="true" @cellClick="onCellClickGrdSearch" :update_paras="['PK', 'FACTORY_NAME', 'MATERIAL_NAME', 'DELIVERY_DT', 'ORDER_CODE', 'ORDER_NO', 'DESCRIPTION_01', 'DESCRIPTION_02', 'QTY', 'UNIT', 'QR_CODE']" />
          </v-row>
        </v-card>
      </v-col>
    </v-row>
    <color-picker ref="refColorDialog" @callBackData="onCallBackColor" :inputColor="selectedColor" />
  </v-container>
</template>

<!-- ================================================================= END DESIGN LAYOUT & BEGIN SCRIPT ========================================================================= -->

<script>
import Swal from 'sweetalert2/dist/sweetalert2.js';
import 'sweetalert2/src/sweetalert2.scss';
import ColorDialog from '@/components/part/10/controls/hr_color_picker.vue';
export default {
  /*############### DEFAULT #######################*/
  layout: 'default',
  middleware: 'user',
  /*############### components ####################*/
  components: {
    'color-picker': ColorDialog
  },
  /*############### data ##########################*/
  data: () => ({
    dt_scan: '',
    txt_input_rfid_scan: '',
    TSZ_ORDER_PK_list: '',
    selectedPrinter: '',
    txt_search_rfid_cd: '',
    selectedColor: '',
    reportParams: [],
    selectedCompany: '',
    companyList: [],
    printerList: [],
    ifNoPKArray: [],
    ifNoPKArray_2: [],
    P_BRANDGROUP: '',
    P_ORDERDATE: '',
    report_name: '',
    P_ORDERNO: '',
    P_GUBUN: '',
    selectedCellIndex: '',
    tab01: {
      txtOrderPK: []
    }
  }),
  /*############### created #######################*/
  async created() {
    [this.printerList, this.companyList] = await this._getCommonCode2(['SZ001', 'SZ012']);
    //this.initMstData();
    // this.initMstPara();
  },
  /*############### watch ######################*/
  watch: {},
  /*############### computed ######################*/
  computed: {
    user() {
      return this.$store.getters['auth/user'];
    },
    gridHeight() {
      return this.formContainerHeight - 140;
    },
    masterContainerHeight() {
      return (this.formContainerHeight - 48) / 2;
    },
    grdHeader() {
      return [
        {
          dataField: 'PK',
          caption: this.$t('pk'),
          allowEditing: false,
          width: 40,
          visible: false
        },
        {
          dataField: 'FACTORY_CODE',
          caption: this.$t('TÊN CTY'),
          allowEditing: false,
          width: 100
        },
        {
          dataField: 'ITEM_CODE',
          caption: this.$t('ITEM CODE'),
          allowEditing: false,
          width: 120
        },
        {
          dataField: 'ITEM_NAME',
          caption: this.$t('TÊN HÀNG'),
          allowEditing: false,
          width: 300
        },
        {
          dataField: 'LINE_NAME',
          caption: this.$t('LINE'),
          allowEditing: false,
          width: 60
        },
        {
          dataField: 'ORDER_NO',
          caption: this.$t('ORDER_NO'),
          allowEditing: false,
          width: 90
        },
        {
          dataField: 'STYLE_COLOR',
          caption: this.$t('Article No'),
          allowEditing: false,
          width: 150
        },

        {
          dataField: 'DPO',
          caption: this.$t('DPO'),
          allowEditing: false,
          width: 100
        },

        {
          dataField: 'PO_LOT_NO',
          caption: this.$t('PO/ LOTNO'),
          allowEditing: false,
          bgColor: this.bgColor1,
          width: 105
        },
        {
          dataField: 'ARTICLE',
          caption: this.$t('Article'),
          allowEditing: false,
          width: 105
        },
        {
          dataField: 'QTY',
          caption: this.$t('QTY'),
          allowEditing: false,
          width: 70,
          dataType: 'number',
          formatFloat: 0
        }
        // { dataField: "UNIT", caption: this.$t("UNIT"), allowEditing: false, width: 50 },
        // { dataField: "QR_CODE", caption: this.$t("QR_CODE"), allowEditing: false, width: 170 },
      ];
    }
  },
  /*############### mounted #######################*/
  mounted() {},

  /*############### methods #######################*/
  methods: {
    handleReport() {
      if (this.selectedCompany === 'ALL') {
        alert(this.$t('Vui lòng không chọn all để xuất file excel'));
      } else if (
        this.selectedCompany === 'VY'
        // ||
        // this.selectedCompany === "VJ2"
      ) {
        this.onReport_1_vip();
      } else {
        this.onReport_1_vip2();
      }
    },

    async onCellClick(row) {
      if (!row.column.editable) {
        return;
      }
      if (row.column.datafield == 'colour') {
        this.openColorPicker(row);
      }
    },
    openColorPicker(data) {
      this.selectedCellIndex = data.rowindex;
      this.$refs.refColorDialog.dialogIsShow = true;
    },
    onCallBackColor(value) {
      this.$refs.grdTags.onSet('colour', value, true, this.selectedCellIndex);
    },
    //==============================
    async onCellClickGrdSearch(_event) {
      let ds = this.$refs.grdTags.getSelectRowsData();
      await this.$nextTick();
      /*if (!ds.length) {
              this.showNotification("danger", this.$t("please_select_data"), "");
              return;
            }*/
      this.TSZ_ORDER_PK_list = ds.map(item => item.PK).join(',');
      //alert(this.TSZ_ORDER_PK_list)
    },
    //=============================
    async setPrinter() {
      try {
        let ds = this.$refs.grdTags.getSelectRowsData();
        await this.$nextTick();
        if (!ds.length) {
          this.showNotification('danger', this.$t('please_select_data'), '');
          return;
        }
        this.ifNoPKArray = ds.map(item => item.PK).join(',');
        this.ifNoPKArray_2 = ds.map(item => item.TSW_S_FLTCOLOR_PK).join(',');
        // console.log("ifNoPKArray:", this.ifNoPKArray)
        const dso = {
          type: 'process',
          updpro: 'SW_PRO_SWSO800_SET_PRINTER',
          para: ['u', this.P_BRANDGROUP, this.P_ORDERDATE, this.P_ORDERNO, this.selectedPrinter, this.ifNoPKArray, this.ifNoPKArray_2]
        };
        const result = await this._dsoCall(dso, 'process', false);
        // console.log("confirm:", result);
        this.$refs.grdTags.loadData();
        //this.$refs.gridTID.loadData();
        if (result) {
          this.showNotification('success', this.$t('process_success'), '', 500);
        }
      } catch (error) {
        console.log('confirm-setPrinter exception:', error.message);
      }
    },
    //=============================
    async setProcessSTT() {
      try {
        /*let ds = this.$refs.grdTags.getSelectRowsData();
                await this.$nextTick();
                if (!ds.length) {
                  this.showNotification("danger", this.$t("please_select_data"), "");
                  return;
                }*/
        //this.ifNoPKArray = ds.map((item) => item.PK).join(",");
        //this.ifNoPKArray_2 = ds.map((item) => item.TSW_S_FLTCOLOR_PK).join(",");
        // console.log("ifNoPKArray:", this.ifNoPKArray)
        const dso = {
          type: 'process',
          updpro: 'SW_PRO_SWSO800_STT_NOCACHE',
          para: ['u', this.dt_scan.replace('-', '')]
        };
        const result = await this._dsoCall(dso, 'process', false);
        // console.log("confirm:", result);
        this.$refs.grdTags.loadData();
        //this.$refs.gridTID.loadData();
        if (result) {
          this.showNotification('success', this.$t('process_success'), '', 500);
        }
      } catch (error) {
        console.log('confirm-setPrinter exception:', error.message);
      }
    },
    //==============================
    async OnSetPrinter() {
      let tab = 4;
      alert('Are you sure set printer ?' + this.selectedPrinter);
      const dso = {
        type: 'process',
        updpro: 'SW_PRO_SWSO800_SETPRINTER',
        para: [this.dt_scan.replace('-', ''), this.selectedPrinter]
      }; //
      const result = await this._dsoCall(dso, 'process', false);
      setTimeout(() => {
        this.$refs.grdTags.loadData();
      }, 1000);
    },
    //==============================
    async OnDeleteMaster() {
      let tab = 4;
      alert('Are you sure delete all data for date?' + this.dt_scan.replace);
      const dso = {
        type: 'process',
        updpro: 'SW_UPD_SWSO800_DELETE',
        para: [this.dt_scan.replace('-', ''), this.selectedPrinter]
      }; //
      const result = await this._dsoCall(dso, 'process', false);
      setTimeout(() => {
        this.$refs.grdTags.loadData();
      }, 1000);
    },
    //=============================
    async onProcessConfirm(action) {
      // this.actionProcess = action;
      //this.actionDialog = true;

      let promise = Swal.fire({
        icon: 'question',
        title: this.$t('do_you_want_to' + '_' + action.toLowerCase()),
        showCancelButton: true,
        confirmButtonText: this.$t('yes'),
        cancelButtonText: this.$t('no')
      }).then(result => {
        if (result.isConfirmed) {
          if (action === 'SAVE_DATA') {
            this.onSave();
          } else if (action === 'DELETE_DATA') {
            this.onDelete();
          }
        }
      });

      await promise;
    },

    onSearch() {
      this.$refs.grdTags.loadData();
    },
    async onSaveScanRFID1() {
      //alert("aa");
      this.onSaveScanRFID();
    },

    async onSaveScanRFID() {
      const dso = {
        type: 'process',
        updpro: 'SW_PRO_SWSO400_NOCACHE',
        para: [this.txt_input_rfid_scan]
      };
      let row = await this._dsoCall(dso, 'SUBMIT', false);
      if (row) {
        //this.showNotification("success", "Information", this.$t("success"));
        this.onSearch();
      }
      this.txt_input_rfid_scan = null;
      this.$refs.barcode.focus();
    },
    onAdd() {
      this.$refs.grdTags.addRow();
    },

    async onSave() {
      // Đợi một chút để đảm bảo grid đã cập nhật dữ liệu
      await new Promise(resolve => setTimeout(resolve, 0));

      if (this.OnValidate()) {
        try {
          await this.$refs.grdTags.saveData();
          this.showNotification('success', this.$t('Data saved successfully'), '', 4000);
        } catch (error) {
          console.error('Error saving data:', error);
          this.showNotification('error', this.$t('Error saving data'), '', 4000);
        }
      }
    },

    /* async onSave() {
           
           this.$refs.grdTags.saveData();
           //}
         },*/
    // onCellClickDataGrid1({ BRANDGROUP, ORDERDATE, ORDERNO, GUBUN }) {
    //   /*this.orderPK = PK;
    //   this.selectedIFNo = IF_NO;
    //   this.P_BRANDGROUP = BRANDGROUP;
    //   this.P_ORDERDATE = ORDERDATE;
    //   this.P_ORDERNO = ORDERNO;
    //   this.P_COLOR = COLOR;
    //   this.P_SIZES = SIZES;
    //   this.P_KIND = KIND;
    //   this.P_CAREQTY = CAREQTY;
    //   this.P_TSW_S_FLTORDER_PK = PK;*/
    //   this.P_BRANDGROUP = BRANDGROUP;
    //   this.P_ORDERDATE = ORDERDATE;
    //   this.P_ORDERNO = ORDERNO;
    //   this.P_GUBUN = GUBUN;

    //   this.reportParams = [this.P_BRANDGROUP, this.P_ORDERDATE, this.P_ORDERNO, this.dt_scan.replace('-', '')];
    //   //alert(this.P_BRANDGROUP);

    //   this.report_name = BRANDGROUP + "_" + ORDERDATE + "_" + ORDERNO + "_imp_Y_GUBUN_" + GUBUN + ".xlsx";

    //   //this.searchFromTab(this.selectedTab);
    // },

    async downloadExcel() {
      try {
        this.isProcessing = true;
        var reportPath;
        var reportName = this.report_name;
        var proc;
        var proc2;
        var params;

        reportPath = 'report/sw/20/rpt_sw20030_rfid_y_1.xlsx';
        proc = 'SW_RPT_SWSO800_RFID_Y';
        //reportName = "RPT_SW20030_RFID_Y_1.xlsx";
        params = this.reportParams;

        let excel = [];
        var insertHeader = [];

        /* console.log(`reportPath: ${reportPath} - proc: ${proc} - params: ${params} - reportName: ${reportName}`); */
        // console.log(excel)
        let res;
        if (proc2 === 'CARELABEL') {
          res = await this.$axios.$get('/dso/makereport', {
            responseType: 'blob',
            params: {
              template: reportPath,
              excel: JSON.stringify(excel),
              debug: true
            }
          });
        } else {
          res = await this.$axios.$get('dso/expbigexcel', {
            responseType: 'blob',
            params: {
              proc: proc,
              para: params
            }
          });
        }
        console.log('res:', res);
        if (res) {
          if (proc2 === 'CARELABEL') {
            /* const message = `
                        [KO] 이것은 취급주의 라벨 오더입니다. 'KIND' 을(를) 'CAREQTY' 개 생산하십시오.
                        [EN] It's PO of Handle with care label, please produce 'CAREQTY' of 'KIND' label.
                        [VN] Đây là đơn đặt hàng nhãn mác chú ý sử dụng. Hãy sản xuất cái mác 'CAREQTY' của 'Kind'.
                        ` */
            //const message = this.$t("export_success_message", { careQty: this.P_CAREQTY, kind: this.P_KIND });
            // console.log("message:", message);
            this.$refs.alertDialog.showAlert('success', 'success', '', message);
            // this.showNotification("success", this.$t("export_success_message"), "", 6000);
          }
          this._ExcelSaveAs(res, reportName);
          this.isProcessing = false;
        } else {
          this.isProcessing = false;
          this.showNotification('danger', this.$t('fail_to_export_report'), '', 4000);
        }
      } catch (error) {
        this.isProcessing = false;
        console.log('downloadExcel-catch exception:', error.message);
      } finally {
        this.isProcessing = false;
      }
    },
    //=======BEGIN===PRINT------REPORT======WORKING=========SHEET==========
    async OnReport() {
      let p_param = ['', '', this.dt_scan.replace('-', ''), '', '', '', '', ''];
      let report_no = '01';
      let report_path = '';
      let report_name = '';
      let report_name_ext = 'xlsx';
      let excel = [];

      let report_main = 'rpt_swso410_korean_carelabel_rfid_03';
      let report = 'rpt_swso800_korean_carelabel_rfid_y_ws_qc';
      /*if(this.tab01.lstLabelType==="01")
            {
              report = "rpt_swso410_caution_label_01";
            }
            if(this.tab01.lstLabelType==="02")
            {
              report = "rpt_swso410_ec_carelabel_02";
            }
            if(this.tab01.lstLabelType==="03")
            {
              report = "rpt_swso410_korean_carelabel_rfid_03";
            }
            if(this.tab01.lstLabelType==="04")
            {
              report = "rpt_swso410_korean_carelabel_normal_04";
            }
            if(this.tab01.lstLabelType==="05")
            {
              report = "rpt_swso410_price_tag_china_rfid_05";
            }
            if(this.tab01.lstLabelType==="06")
            {
              report = "rpt_swso410_price_tag_china_normal_06";
            }
            if(this.tab01.lstLabelType==="07")
            {
              report = "rpt_swso410_price_tag_global_rfid_07";
            }
            if(this.tab01.lstLabelType==="08")
            {
              report = "rpt_swso410_price_tag_global_normal_08";
            }
            if(this.tab01.lstLabelType==="09")//same 02
            {
              report = "rpt_swso410_ec_carelabel_09";
            }
            if(this.tab01.lstLabelType==="10")//same 03
            {
              report = "rpt_swso410_korean_carelabel_rfid_10";
            }
            if(this.tab01.lstLabelType==="11")//same 04
            {
              report = "rpt_swso410_korean_carelabel_normal_11";
            }
            if(this.tab01.lstLabelType==="12")//same 04
            {
              report = "rpt_swso410_korean_carelabel_ticker_12";
            }*/
      //rpt_swso410_EC_Carelabel_02
      try {
        //alert(p_param);
        this._ExcelSaveAs(
          await this.$axios.$get('/dso/makereport', {
            responseType: 'blob',
            params: {
              template: 'report/sw/10/' + report_main + '.xlsx',
              excel: JSON.stringify([
                {
                  insertRange: [
                    {
                      range: 'A1:AJ1',
                      proc: 'SW_RPT_SWSO800_WORKING_SHEET_QC',
                      params: [...p_param] //SW_SEL_SW10110_export_custom
                    }
                  ],
                  insertRows: [
                    {
                      startRow: 3,
                      proc: 'SW_RPT_SWSO800_WORKING_SHEET_QC',
                      params: [...p_param],
                      stringColumns: ['CUSTOMER', 'LOCATION'],
                      subStyle: {
                        font: { bold: true },
                        fill: {
                          type: 'pattern',
                          pattern: 'solid',
                          fgColor: { argb: 'FFE599' },
                          bgColor: { argb: 'FFE599' }
                        }
                      }
                      //startRow: 8, proc: "SW_SEL_SW10090_REPORT_FACT_DT", params: [...p_param]
                    }
                  ]
                }
              ]),
              convert: 'xlsx'
            }
          }),
          report + '.' + 'xlsx'
        );
      } catch (e) {
        this.showNotification('danger', this.$t('fail_to_export_report'), '', 4000);
      }
    },

    async onCellClickDataGrid1(event) {
      try {
        if (!event || !event.data) {
          console.log('No event data received');
          return;
        }

        if (this.$refs.grdTags) {
          const selectedRows = this.$refs.grdTags.getSelectRowsData();
          console.log('Selected rows:', selectedRows);

          if (selectedRows && selectedRows.length > 0) {
            this.tab01.txtOrderPK = selectedRows.map(row => {
              console.log('Processing row:', row);
              return {
                PK: row.PK,
                QR_CODE: row.QR_CODE || row.PK // Fallback to PK if QR_CODE not available
              };
            });
            this.$store.commit('SW_SEL_SWNK140_NOCACHE', this.tab01.txtOrderPK);
          }
        }
      } catch (error) {
        console.error('Error in onCellClickDataGrid1:', error);
        this.showNotification('error', 'Error selecting data', error.message, 4000);
      }
    },

    async onReport_1_vip() {
      try {
        if (!this.$refs.grdTags) {
          this.showNotification('warning', 'Please select data first', '', 4000);
          return;
        }

        const selectedRows = this.$refs.grdTags.getSelectRowsData();
        if (!selectedRows || selectedRows.length === 0) {
          this.showNotification('warning', 'Please select at least one row', '', 4000);
          return;
        }

        // Tạo mới cancelTokenSource cho mỗi request
        this.cancelTokenSource = this.$axios.CancelToken.source();

        const selectedPKs = selectedRows.map(row => row.PK);
        const data_search = {
          P_RPT_FILE: 'rptswso710_barcode_detail_nike',
          P_FILE_TYPE: '.xlsx',
          P_TPAR_ORDER_pk: selectedPKs,
          cancelKey: this.cancelTokenSource.token.toString()
        };

        this.isProcessing = true;
        this.isLoading = true;
        this.loadingMessage = {
          english: 'Please wait while the data is being exported to Excel...',
          vietnamese: 'Vui lòng chờ trong khi báo cáo đang được tạo đến Excel...'
        };

        const result = await this.$axios.$get('/report/rptswso420/swfx020_packing_other_list', {
          responseType: 'blob',
          params: {
            para: JSON.stringify(data_search)
          },
          cancelToken: this.cancelTokenSource.token,
          timeout: 300000,
          headers: {
            'Cancel-Key': this.cancelTokenSource.token.toString()
          }
        });

        if (result) {
          // Luôn xuất ra file Excel, không quan tâm số lượng selectedPKs
          const fileName = 'rptswso710_barcode_detail.xlsx';
          this._ExcelSaveAs(result, fileName);
        }
      } catch (error) {
        if (this.$axios.isCancel(error)) {
          console.log('Request cancelled:', error.message);
          try {
            await this.$axios.post('/report/rptswso710/cancelReport', {
              cancelKey: this.cancelTokenSource.token.toString()
            });
          } catch (cancelError) {
            console.error('Error cancelling backend process:', cancelError);
          }
          this.showNotification('info', 'Export was cancelled', '', 4000);
        } else {
          console.error('Error during export:', error);
          this.showNotification('danger', error.message || 'Export failed', '', 4000);
        }
      } finally {
        if (!this.isCancelling) {
          this.isProcessing = false;
          this.isLoading = false;
          this.loadingMessage = '';
        }
        this.cancelTokenSource = null;
      }
    },

    async onReport_1_vip2() {
      try {
        if (!this.$refs.grdTags) {
          this.showNotification('warning', 'Please select data first', '', 4000);
          return;
        }

        const selectedRows = this.$refs.grdTags.getSelectRowsData();
        if (!selectedRows || selectedRows.length === 0) {
          this.showNotification('warning', 'Please select at least one row', '', 4000);
          return;
        }

        // Tạo mới cancelTokenSource cho mỗi request
        this.cancelTokenSource = this.$axios.CancelToken.source();

        const selectedPKs = selectedRows.map(row => row.PK);
        const data_search = {
          P_RPT_FILE: 'rptswso710_barcode_detail_nike',
          P_FILE_TYPE: '.xlsx',
          P_TPAR_ORDER_pk: selectedPKs,
          cancelKey: this.cancelTokenSource.token.toString()
        };

        this.isProcessing = true;
        this.isLoading = true;
        this.loadingMessage = {
          english: 'Please wait while the data is being exported to Excel...',
          vietnamese: 'Vui lòng chờ trong khi báo cáo đang được tạo đến Excel...'
        };

        const result = await this.$axios.$get('/report/rptswso420/swfx020_packing_other_list2', {
          responseType: 'blob',
          params: {
            para: JSON.stringify(data_search)
          },
          cancelToken: this.cancelTokenSource.token,
          timeout: 300000,
          headers: {
            'Cancel-Key': this.cancelTokenSource.token.toString()
          }
        });

        if (result) {
          // Luôn xuất ra file Excel, không quan tâm số lượng selectedPKs
          const fileName = 'rptswso710_barcode_detail.xlsx';
          this._ExcelSaveAs(result, fileName);
        }
      } catch (error) {
        if (this.$axios.isCancel(error)) {
          console.log('Request cancelled:', error.message);
          try {
            await this.$axios.post('/report/rptswso710/cancelReport', {
              cancelKey: this.cancelTokenSource.token.toString()
            });
          } catch (cancelError) {
            console.error('Error cancelling backend process:', cancelError);
          }
          this.showNotification('info', 'Export was cancelled', '', 4000);
        } else {
          console.error('Error during export:', error);
          this.showNotification('danger', error.message || 'Export failed', '', 4000);
        }
      } finally {
        if (!this.isCancelling) {
          this.isProcessing = false;
          this.isLoading = false;
          this.loadingMessage = '';
        }
        this.cancelTokenSource = null;
      }
    },

    // Helper method để lưu file
    async _ExcelSaveAs(data, fileName) {
      try {
        const blob = new Blob([data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error saving file:', error);
        throw error;
      }
    },
    print() {},

    async OnDeleteMaster() {
      let tab = 4;
      alert('Delete Data Order?');
      const dso = {
        type: 'process',
        updpro: 'SW_PRO_SWFX020_DELETE',
        para: [this.selectedCompany, this.dt_scan.replace('-', ''), this.dt_to.replace('-', ''), this.txt_search_rfid_cd]
      }; //
      const result = await this._dsoCall(dso, 'process', false);
      setTimeout(() => {
        this.search();
      }, 1000);
    },
    //======END====PRINT------REPORT======WORKING=========SHEET==========
    ///Begin Hàm validate input///
    checkData() {
      return true;
    },
    onAfterImport(obj) {
      this.onSearch();
    },
    ///End Hàm validate input///
    onDelete() {
      this.$refs.grdTags.deleteRows();
    },

    myCellHTML(row, column, value, cellhtml) {
      //this fuction is to create a html string for the chart to render in the grid
      let html_children = '';

      // for (let i = 0; i < value.length; i++) {
      //   const e = value[i];
      //   let color = "";
      //   switch (e.type) {
      //     case "operating":
      //       color = "#3171D3";
      //       break;
      //     case "none_operating":
      //       color = "#CA0A28";
      //       break;
      //     case "blank":
      //       color = "#808080";
      //       break;
      //   }
      //   if (value.length <= 1) {
      //     html_children =
      //       html_children +
      //       "<div style='background-color:" +
      //       color +
      //       ";height:50%; width:" +
      //       100 +
      //       "%!important'></div>";
      //   } else {
      //     html_children =
      //       html_children +
      //       "<div style='background-color:" +
      //       color +
      //       ";height:50%; width:" +
      //       (e.time / 60) * 100 +
      //       "%!important'></div>";
      //   }
      // }
      if (value == '' || value == null) {
        value = '#CA0A28';
      }
      let html = `<did style='height:100%;width:100%;display: flex;align-items: center;justify-content: center'>
           <span style="background-color:${value};height:80%;width:80%;border-radius: 5px;display: flex;align-items: center;justify-content: center;color:white"><p>${value}</p></span>
        </div>`;
      return html;
    }
  }
};
/*==================================================================== END export default  ========================================================================================*/
</script>
<!-- ================================================================= END SCRIPT  ============================================================================================== -->
