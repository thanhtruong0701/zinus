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
                                    :columnsresize="false" @onRowPrepared="onRowPreparedGrid11" :autoresize="true"
                                    :gridfilter='true' :height="limitHeight" :header="visibleHeaders"></BaseGridView>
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
        visibleAttColumns: [],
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
        limitHeight() {
            return this.windowHeight - 330;
        },
        passwordConfirmationRule() {
            if (this.password === this.confirmPassword) {
                return true;
            }
            return this.$t("confirm_pass_not_match", "common");
        },
        visibleHeaders() {
            const baseHeaders = [
                { dataField: 'PO_NO', caption: this.$t('PO_NO'), allowEditing: true },
                { dataField: 'BARCODE', caption: this.$t('BARCODE_NO'), allowEditing: true },
                { dataField: 'SIZE_CODE', caption: this.$t('SIZE_CODE'), allowediting: true, width: 90 },
            ];

            const attHeaders = this.visibleAttColumns.map(attField => ({
                dataField: attField,
                caption: this.$t(attField),
                allowEditing: true,
                formatFloat: '0',
                width: 70,
                calculateCellValue: (rowData) => {
                    return rowData[attField] !== null && rowData[attField] !== undefined ? rowData[attField] : null;
                }
            }));

            const footerHeaders = [
                { dataField: 'TOTAL', caption: this.$t('TOTAL'), allowEditing: true, formatFloat: '0', width: 90 },
                { dataField: 'G_TOTAL', caption: this.$t('G_TOTAL'), allowEditing: true, formatFloat: '0', width: 90 },
                { dataField: 'LOSS', caption: this.$t('LOSS'), allowEditing: true, formatFloat: '0', width: 90 },
                { dataField: 'EXTRA', caption: this.$t('EXTRA'), allowEditing: true, formatFloat: '0', width: 90 },
                { dataField: 'PRINTED_NO', caption: this.$t('PRINTED_NO'), allowEditing: true, formatFloat: '0', width: 100 },
                { dataField: 'REMAIN', caption: this.$t('REMAIN'), allowEditing: true, formatFloat: '0', width: 90 },
                { dataField: 'PRINTED_TIME', caption: this.$t('PRINTED_TIME'), allowEditing: true, width: 110 },
            ];

            return [...baseHeaders, ...attHeaders, ...footerHeaders];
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
                updpro: "SZ_SEL_SWNK030_EXPORT_NOCACHE",
                para: paramsData,
            };

            let result = await this._dsoCall(dso, 'confirm', false, true);
            if (result) {
                this.updateVisibleAttColumns(result);
                this.$refs.grdAccount.setDataSource(result);
            }
        },

        updateVisibleAttColumns(data) {
            this.visibleAttColumns = [];
            if (data && data.length > 0) {
                const attColumns = [];
                for (let i = 1; i <= 45; i++) {
                    const attField = `ATT${i.toString().padStart(2, '0')}`;
                    if (data.some(row => row[attField] !== null && row[attField] !== undefined)) {
                        attColumns.push(attField);
                    } else {
                        break;
                    }
                }
                this.visibleAttColumns = attColumns;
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
        },
        //==============================
        onRowPreparedGrid11(e) {
            this.onRowPreparedGrid_ALL(e);
        },


        onRowPreparedGrid_ALL(e) {
            if (e.rowType === "data") {
                if (e.data.ISTOTAL === 1) {
                    e.rowElement.style.fontWeight = "bold"
                    e.rowElement.style.background = "#FFE599";

                }
            }
        },
        //==============================
        checkUpdatingItem(e) {
            //console.log(e)
        },
        checkUpdatedItem(data) {
            if (!data.cancel) {
                if (data.data._rowstatus !== "i") {
                    data.data._rowstatus = "u";
                }
                if (data.data.CCY == this.txtBookCcy) {
                    if (data.data.BK_AMT_DR == 0 || data.data.BK_AMT_DR == "0") {
                        data.data.BK_AMT_DR = data.data.TR_AMT_DR;
                    }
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
                    element[0].style.background = "#ff5252";
                    element[0].style.color = "#fff";
                } else {
                    element[0].style.background = "";
                    element[0].style.color = "";
                }
            }
        }
    }
};
</script>
