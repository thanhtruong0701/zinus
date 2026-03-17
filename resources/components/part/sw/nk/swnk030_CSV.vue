<template>
    <v-container fluid class="pa-0">
        <v-row no-gutters>
            <v-col cols="12">
                <!-- Data Table -->
                <v-row align="center" justify="center">
                    <v-col cols="12" class="py-0">
                        <v-card outlined tile v-resize="onResize">
                            <v-col cols="12">
                                <BaseGridView :headertype="1" ref='grdAccount' :editable="true" :multiselect='true'
                                    :columnsresize="false" :autoresize="false" :gridfilter='true' :height="limitHeight"
                                    :header="header1"></BaseGridView>
                            </v-col>
                            <!-- allow-save-custom -->

                        </v-card>
                    </v-col>
                </v-row>
            </v-col>
        </v-row>
        <account-dialog ref="accountDialog" @returnAccountInfo="mappingAccount"></account-dialog>
    </v-container>
</template>

<script>
import AccountDialog from "@/components/dialog/AccountDialog";
import Editor from 'devextreme/ui/editor/editor';

export default {
    DataGridView: () => import("@/components/control/DataGridView"),
    layout: "default",
    middleware: "user",
    props: ["searchParams", "selectedCompany"],

    components: {
        AccountDialog
    },

    data: () => ({
        defaultParas: null,
        //colunm list
        lstCCY: [],
        // Table Data
        acountList: [],
        selectedItemKeys: [],

        // Delete
        deleteDialog: false,
        deleteProps: [],

        // Employee Dialog
        selectedAccount: "",
        columnHeaders: [],
        txtBookCcy: "VND",
        multiSelectMode: false,
    }),
    async mounted() {
        this.getCurrency();
        //this.txtBookCcy = this.defaultParas.BOOK_CCY;
        console.log(this.defaultParas);
    },
    computed: {
        user() {
            return this.$store.getters["auth/user"];
        },
        limitHeight() { return 400 },

        header1() {
            return [
                { field: "PO_NO", width: 140, title: "A_货号", alignment: "left", type: "text", visible: true, cellClassName: this.cellClassName, cellClassName: this.cellClassName },
                { field: "PRODUCT_NAME", width: 60, title: ("品名"), alignment: "left", type: "text", visible: true, cellClassName: this.cellClassName, cellClassName: this.cellClassName },
                { field: "COLOR_NAME", width: 140, title: ("color_颜色"), alignment: "left", type: "text", visible: true, cellClassName: this.cellClassName, cellClassName: this.cellClassName },
                { field: "UPPER_NAME", width: 135, title: ("D_面料"), alignment: "left", visible: true, allowEditing: true, cellClassName: this.cellClassName, cellClassName: this.cellClassName },
                { field: "OUTSOLE", width: 100, title: ("底料"), alignment: "left", visible: true, allowEditing: true, cellClassName: this.cellClassName, cellClassName: this.cellClassName },
                { field: "IMPLEMENTATION_STANDARDS", width: 140, title: ("TC_执行标准"), alignment: "left", visible: true, allowEditing: true, cellClassName: this.cellClassName, cellClassName: this.cellClassName },
                { field: "GENDER", width: 65, title: ("性别"), alignment: "left", type: "text", visible: true, cellClassName: this.cellClassName, cellClassName: this.cellClassName },
                { field: "SERIES", width: 140, title: ("H_系列"), alignment: "left", type: "text", visible: true, allowEditing: true, cellClassName: this.cellClassName, cellClassName: this.cellClassName },
                { field: "SHOE_LOGO", width: 75, title: ("I_鞋标志"), alignment: "center", type: "text", visible: true, cellClassName: this.cellClassName },
                { field: "RETAIL_PRICE", width: 65, title: ("699_零售价"), alignment: "right", type: "number", visible: true, cellClassName: this.cellClassName },
                { field: "ANTI_TAMPERING", width: 435, title: ("防窜码"), alignment: "left", type: "text", visible: true, cellClassName: this.cellClassName },
                { field: "INNER_BOX_CODE", width: 160, title: ("EAN码"), alignment: "right", type: "number", visible: true, cellClassName: this.cellClassName },
                { field: "BARCODE_EAN", width: 160, title: ("EAN_物流码"), alignment: "right", type: "text", visible: true, cellClassName: this.cellClassName },
                { field: "SIZE_CODE", width: 65, title: ("尺码编码"), alignment: "right", type: "number", visible: true, cellClassName: this.cellClassName },
                { field: "SIZE_US", width: 75, title: ("US码"), alignment: "center", type: "text", visible: true },
                { field: "SIZE_UK", width: 65, title: ("UK码"), alignment: "right", type: "number", visible: true },
                { field: "SIZE_CHN", width: 75, title: ("CHN码"), alignment: "center", type: "text", visible: true },
                { field: "SIZE_EUR", width: 65, title: ("EUR码"), alignment: "right", type: "number", visible: true },
                { field: "NATION", width: 75, title: ("国家"), alignment: "center", type: "text", visible: true },
                { field: "QR_NAME", width: 350, title: ("QR_二维码"), alignment: "right", type: "number", visible: true },
                { field: "PICTURE_NAME", width: 240, title: ("图片"), alignment: "center", type: "text", visible: true },
                { field: "ID_QR_CODE", width: 160, title: ("ID_内盒码"), alignment: "right", type: "number", visible: true },
                { field: "LEVEL_NAME", width: 75, title: ("等级"), alignment: "center", type: "text", visible: true },
                { field: "PROCESSING_TECHNOLOGY", width: 65, title: ("X_加工工艺"), alignment: "right", type: "number", visible: true },
                { field: "INSPECTORS", width: 75, title: ("检验员"), alignment: "center", type: "text", visible: true },
                { field: "ORDER_NO", width: 160, title: ("PO_NO"), alignment: "right", type: "number", visible: true },
                { field: "STT3", width: 75, title: ("stt"), alignment: "center", type: "text", visible: true },
                { field: "TONG", width: 65, title: ("tong"), alignment: "right", type: "number", visible: true },
                { field: "STT2", width: 75, title: ("stt2"), alignment: "center", type: "text", visible: true },
                { field: "TONG2", width: 65, title: ("tong2"), alignment: "right", type: "number", visible: true },
                { field: "DELI_DATE", width: 75, title: ("deli_date"), alignment: "center", type: "text", visible: true },
                { field: "COUNT_DUPPLICATE", width: 75, title: ("COUNT_DUPPLICATE"), alignment: "center", type: "text", visible: true, cellClassName: this.cellClassName },
            ]
        },

    },
    methods: {
        async getCurrency() {
            const commoncode = await this._getCommonCode2(
                ["ACAB0110"],
                this.selectedCompany
            );
            this.lstCCY = commoncode[0];
        },
        /* async PasteRow(defaultParas, evt) {
           const rows = await this._PasteRow(
             defaultParas,
             ["AC_CD", "CCY", "TR_AMT_DR", "TR_AMT_CR", "BK_AMT_DR", "BK_AMT_CR"],
             evt
           );
           //console.log(rows);
           rows.forEach(e => {
             this.acountList.push(e);
           });
         },*/
        onCellPrepared({
            column,
            cellElement,
            rowType
        }) {
            if (rowType === "data" && column.dataField === "AC_NM") {
                cellElement.style.background = "#79c98e";
            }
        },
        async search(paramsData) {

            const dso = {
                type: "process",
                updpro: "SZ_SEL_SWNK030_CSV_NOCACHE",
                para: paramsData,
            };

            let result = await this._dsoCall(dso, 'confirm', false, true);
            if (result) {
                this.$refs.grdAccount.setDataSource(result);
            }
        },

        addNew(defaultParas) {
            const uid = Date.now();
            this.defaultParas = defaultParas;
            this.$refs.grdAccount.addRowStruct({
                _rowstatus: "i",
                PK: uid,
                AC_CD: this.defaultParas.AC_CD_MST,
                AC_NM: this.defaultParas.AC_NM_MST,
                CCY: this.defaultParas.AC_CCY_MST,
                TR_AMT_DR: null,
                TR_AMT_CR: null,
                BK_AMT_DR: null,
                BK_AMT_CR: null,
                TCO_COMPANY_PK: this.defaultParas.TCO_COMPANY_PK,
                STD_YM: this.defaultParas.STD_YM,
                TCO_BUSPLACE_PK: this.defaultParas.TCO_BUSPLACE_PK
            });
            this.txtBookCcy = this.defaultParas.BOOK_CCY;
        },
        async save(searchParams) {
            this.searchParams = searchParams;
            this.$refs.grdAccount.saveData();
            /* this.$refs.grdAccount.instance.saveEditData().then(async()=>{
                   const dso = {
                           type: "grid",
                           selpro: "ac_sel_6045020_account",
                           updpro: "ac_upd_6045020_account",
                           para: searchParams,
                           elname: [
                             "_rowstatus",
                             "PK",
                             "AC_CD",
                             "CCY",
                             "TR_AMT_DR",
                             "TR_AMT_CR",
                             "BK_AMT_DR",
                             "BK_AMT_CR",
                             "TCO_COMPANY_PK",
                             "STD_YM"
                           ],
                           requirecol: ["AC_CD", "CCY", "TCO_COMPANY_PK", "STD_YM"],
                           data: this.acountList
                         };
                         const result = await this._dsoCall(dso, "update", true);
                         if (result) {
                           this.acountList = result;
                         }
             })*/
        },
        openAccountDialog(row) {
            this.multiSelectMode = true;
            if (row.rowIndex > -1) {
                if (row.column.dataField === "AC_NM") {
                    this.$refs.accountDialog.dialogIsShow = true;
                    this.selectedAccount = {
                        ...row
                    };
                }
            }
        },
        //------------------setcolor--------his------with--basegridview--------------
        cellClassName(row, columnfield, value, rowdata) {
            if (rowdata.ISTOTAL === 1) {
                return "cellChangedSW20130";
            }

            /*if(columnfield == "NEW_THR_WG_PK" && rowdata.NEW_THR_WG_PK != rowdata.OLD_THR_WG_PK) {
                return "cellChangedSW20130";
            }*/

            return this.cellClassStatus(rowdata);
        },
        //-----------------------------------------------------------
        mappingAccount(item) {
            //console.log(item);
            this.$refs.grdAccount.setCellValue(
                "AC_CD",
                item.AC_CD,
                this.selectedAccount.data.PK
            );
            this.$refs.grdAccount.setCellValue(
                "AC_NM",
                item.AC_NM,
                this.selectedAccount.data.PK
            );
            this.$refs.grdAccount.setCellValue(
                "CCY",
                item.CCY,
                this.selectedAccount.data.PK
            );
            /* const userIdx = this.acountList.findIndex(
               x => x.PK === this.selectedAccount.data.PK
             );
            if (userIdx > -1) {
               this.acountList[userIdx].AC_CD = item.AC_CD;
               this.acountList[userIdx].AC_NM = item.AC_NM;
               this.acountList[userIdx].CCY = item.CCY;
               if (this.acountList[userIdx]._rowstatus !== "i") {
                 this.acountList[userIdx]._rowstatus = "u";
               }
             }*/
        },
        checkUpdatingItem(e) {
            //console.log(e)
        },
        checkUpdatedItem(data) {
            if (!data.cancel) {
                if (data.data._rowstatus !== "i") {
                    data.data._rowstatus = "u";
                }
                if (data.data.CCY == this.txtBookCcy) {
                    //console.log(data.data.BK_AMT_DR)
                    if (data.data.BK_AMT_DR == 0 || data.data.BK_AMT_DR == "0") {
                        data.data.BK_AMT_DR = data.data.TR_AMT_DR;
                    }
                    //console.log(data.data.BK_AMT_CR)
                    if (data.data.BK_AMT_CR == 0 || data.data.BK_AMT_CR == "0") {
                        data.data.BK_AMT_CR = data.data.TR_AMT_CR;
                    }

                }
            }
        },

        selectionChanged(data) {
            this.selectedItemKeys = data.selectedRowKeys;
        },

        markDeleteItems() {
            //console.log(paramsData);
            if (!this.selectedItemKeys.length) {
                this.$refs.grdAccount.deleteRows();
            } else {
                for (let i = 0; i < this.$refs.grdAccount.getDataSource().length; i++) {
                    const user = this.$refs.grdAccount.getDataSource()[i];
                    for (let j = 0; j < this.selectedItemKeys.length; j++) {
                        const item = this.selectedItemKeys[j];
                        if (item === user.PK) {
                            if (user._rowstatus !== "d") {
                                user._rowstatus = "d";
                                this.setMarkedDeleteRowColor(true, i);
                            } else {
                                user._rowstatus = "";
                                this.setMarkedDeleteRowColor(false, i);
                            }
                        }
                    }
                }
            }
        },

        setMarkedDeleteRowColor(isMarked, idx) {
            const element = this.$refs.grdAccount.instance.getRowElement(idx);
            if (element) {
                if (isMarked) {
                    // element[0].classList.add('mark-delete')
                    element[0].style.background = "#ff5252";
                    element[0].style.color = "#fff";
                } else {
                    // element[0].classList.remove('mark-delete')
                    element[0].style.background = "";
                    element[0].style.color = "";
                }
            }
        }
    }
};
</script>
<style>
.cellChangedSW20130 {
    background-color: #F08080 !important;
}
</style>
