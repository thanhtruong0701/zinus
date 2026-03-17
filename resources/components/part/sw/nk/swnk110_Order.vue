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
                                    :columnsresize="false" :autoresize="true" :gridfilter='true'
                                    :max_height="this.windowHeight * 0.53" :header="header1"></BaseGridView>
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
        limitHeight() { return 650 },

        header1() {
            return [
                { field: "STT", width: 90, title: "STT", alignment: "right", type: "text", fixed: "false", visible: true },
                { field: "IMPORT_DATE", width: 120, title: "Import_date", alignment: "right", visible: true, allowEditing: true, fixed: "false", },
                { field: "PO_NO", width: 130, title: "PO_NO", alignment: "left", type: "text", fixed: "false", visible: true },
                { field: "CUST_TYPE", width: 140, title: "CUST TYPE", alignment: "left", type: "text", visible: true, fixed: "false" },
                { field: "PRODUCT_CODE", width: 140, title: "PRODUCT CODE", alignment: "left", type: "text", visible: true, fixed: "false" },
                { field: "QR_CODE", width: 240, title: "QR CODE", alignment: "right", visible: true, allowEditing: true, fixed: "false" },
                { field: "QTY", width: 90, title: "QTY", alignment: "right", type: "text", visible: true, fixed: "false" },
                { field: "OGAC_DATE", width: 90, title: "OGAC DATE", alignment: "right", type: "text", visible: true, fixed: "false" },
                { field: "DESCRIPTION", width: 90, title: "GHI CHÚ", alignment: "right", visible: true, allowEditing: true, fixed: "flase" },

                // { field: "PRIMARY_COLOR", width: 260, title: "Primary_Color", alignment: "left", visible: true, allowEditing: true },
                // { field: "LEAGUE", width: 95, title: "League", alignment: "left", visible: true, allowEditing: true },
                // { field: "TEAM_NAME", width: 95, title: "Team_Name", alignment: "left", type: "text", visible: true },
                // { field: "PLAYER_NUMBER", width: 110, title: "Player_Number", alignment: "right", type: "number", visible: true, allowEditing: true },
                // { field: "PLAYER_NAME", width: 110, title: "Player_Name", alignment: "center", type: "text", visible: true },
                // { field: "BRAND", width: 100, title: "Brand", alignment: "left", type: "text", visible: true },
                // { field: "GENDER", width: 75, title: "Gender", alignment: "left", type: "text", visible: true },
                // { field: "AGE_GROUP", width: 95, title: "Age_Group", alignment: "left", type: "text", visible: true },
                // { field: "MATERIAL_CONTENT", width: 220, title: "Material_Content", alignment: "left", type: "text", visible: true },
                // { field: "COUNTRY_OF_ORIGIN", width: 125, title: "Country_of_Origin", alignment: "left", visible: true, allowEditing: true },
                // { field: "VENDOR_CODE", width: 160, title: "Vendor_Product_Code", alignment: "left", visible: true, allowEditing: true },
                // { field: "UPC_CODE", width: 160, title: "UPC_Code", alignment: "right", visible: true, allowEditing: true },
                // { field: "SIZE_NUM", width: 50, title: "Size", alignment: "right", visible: true, allowEditing: true },
                // { field: "US", width: 50, title: "US", alignment: "right", type: "number", visible: true },
                // { field: "UK", width: 50, title: "UK", alignment: "right", type: "number", visible: true, allowEditing: true },
                // { field: "EURO", width: 50, title: "EURO", alignment: "right", type: "number", visible: true },
                // { field: "CM", width: 50, title: "CM", alignment: "right", type: "number", visible: true },
                // { field: "QTY", width: 95, title: "Qty", alignment: "right", type: "number", visible: true },
                // { field: "COST_PRICE", width: 95, title: "Cost", alignment: "right", type: "text", visible: true, allowEditing: true, format: "0.00" },
                // { field: "RETAIL_PRICE", width: 75, title: "Retail", alignment: "right", type: "number", visible: true, format: "0.00" }
            ];
        }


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
                updpro: "SW_SEL_SWNK110_ORDER",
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

        mappingAccount(item) {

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
