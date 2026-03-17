<template>
    <v-container fluid class="px-0 pt-0" v-resize="onResize">
        <!-- <v-row align="center" class="px-2">
            <hr-basic-filter ref="filter" @onsearch="onSearch" :buttons="['search']"></hr-basic-filter>
        </v-row> -->
        <v-row cols="12" class="px-4 py-1" justify="center" align="center">
            <v-col cols="2" lg="2" class="py-1 px-1">
                <BaseSelect :outlined="true" item-value="CODE" item-text="NAME" :label="$t('Company')"
                    :lstData="lstAbsenceType" v-model="selectedAbsenceType" @change="OnchangeCompany">
                </BaseSelect>
            </v-col>
            <v-col cols="2" lg="2" class="px-1 py-1">
                <BaseSelect :outlined="true" item-value="CODE" item-text="NAME" :label="$t('Factory')"
                    :lstData="filteredTypes" v-model="selectedType" @change="OnchangeFactory">
                </BaseSelect>
            </v-col>
            <v-col cols="4" lg="3" class="px-0 py-1">
                <v-row no-gutters>
                    <v-col cols="6" lg="6" class="px-1 ">
                        <BaseDatePicker v-model="selectedFromDate" outlined :label="$t('from')" default class="px-0">
                        </BaseDatePicker>
                    </v-col>
                    <v-col cols="16" lg="6" class="px-1 ">
                        <BaseDatePicker v-model="selectedToDate" outlined :label="$t('to')" default class="px-0">
                        </BaseDatePicker>
                    </v-col>
                </v-row>
            </v-col>
            <v-col cols="5" lg="2" class="px-1 py-1 pb-2" align="right">
                <BaseInput :label="$t('PO_NO/STYLE_COLOR')" v-model="txtAccCD_NM"></BaseInput>
            </v-col>
            <v-col cols="1" lg="2" class="px-1 py-1 pb-6 " align="right">
                <v-checkbox :label="$t('Ogac_date')" v-model="showOnlyWithOgacDate" hide-details></v-checkbox>
            </v-col>
            <v-col cols="1">
                <div class="d-flex justify-end pr-12">
                    <BaseButton icon_type="search" :btn_text="$t('search')" @onclick="onSearch()" />
                </div>
            </v-col>
        </v-row>
        <BaseTabs ref="tabs" bgcolor="#426EB4">
            <BaseTab :name="$t('ANTA_CHINA')">
                <v-row>
                    <BaseGridView :headertype="1" ref='idGrid' :height="limitHeight" :header="header" :editable="false"
                        :multiselect="true" :id="'idGrid1'" :customTables="['THR_EMPLOYEE', 'THR_ABSENCE']">
                    </BaseGridView>
                </v-row>
            </BaseTab>
            <BaseTab :name="$t('ANTA_ENGLISH(QR)')">
                <v-row>
                    <BaseGridView :headertype="1" ref='idGrid2' :height="limitHeight" :header="header2"
                        :editable="false" :multiselect="true" :id="'idGrid2'"
                        :customTables="['THR_EMPLOYEE', 'THR_ABSENCE_REG']"></BaseGridView>
                </v-row>
            </BaseTab>
            <BaseTab :name="$t('ANTA_ENGLISH(NONE_QR)')">
                <v-row>
                    <BaseGridView :headertype="1" ref='idGrid3' :height="limitHeight" :header="header3"
                        :editable="false" :multiselect="true" :id="'idGrid3'" :customTables="['THR_EMPLOYEE']">
                    </BaseGridView>
                </v-row>
            </BaseTab>
            <BaseTab :name="$t('JUDAL')">
                <v-row>
                    <BaseGridView :headertype="1" ref='idGrid4' :height="limitHeight" :header="header4"
                        :editable="false" :multiselect="true" :id="'idGrid4'" :customTables="['THR_EMPLOYEE']">
                    </BaseGridView>
                </v-row>
            </BaseTab>
            <BaseTab :name="$t('UNITUS_FORTRA')">
                <v-row>
                    <BaseGridView :headertype="1" ref='idGrid5' :height="limitHeight" :header="header5"
                        :editable="false" :multiselect="true" :id="'idGrid5'" :customTables="['THR_EMPLOYEE']">
                    </BaseGridView>
                </v-row>
            </BaseTab>
            <BaseTab :name="$t('AMAZON')">
                <v-row>
                    <BaseGridView :headertype="1" ref='idGrid6' :height="limitHeight" :header="header6"
                        :editable="false" :multiselect="true" :id="'idGrid6'" :customTables="['THR_EMPLOYEE']">
                    </BaseGridView>
                </v-row>
            </BaseTab>
        </BaseTabs>
    </v-container>
</template>
<script>
import HRBasicGrid from '@/components/part/10/controls/hr_grid.vue';
import HRBasicFilter from '@/components/part/10/controls/hr_basic_filter.vue';
import Swal from 'sweetalert2/dist/sweetalert2.js'
import 'sweetalert2/src/sweetalert2.scss'
import AlertDialog from "@/components/dialog/AlertDialog";
export default {
    layout: 'default',
    middleware: 'user',
    components: {
        'hr-grid': HRBasicGrid,
        'hr-basic-filter': HRBasicFilter,
        "alert-dialog": AlertDialog,
    },
    data: () => ({
        lstAbsenceType: [],
        lstType: [],
        lstOrg: [],
        header: [],
        header2: [],
        header3: [],
        header4: [],
        header5: [],
        header6: [],
        gridData: [],
        selectedAbsenceType: "ALL",
        selectedAbsenceType2: "ALL",
        selectedAbsenceType3: "ALL",
        selectedType: "ALL",
        selectedType2: "ALL",
        selectedType3: "ALL",
        selectedFromDate: null,
        selectedToDate: null,
        selectedFromDate2: null,
        selectedToDate2: null,
        selectedFromDate3: null,
        selectedToDate3: null,
        txtAccCD_NM: "",
        lstAbsenceType: [],
        lstType: [],
        filteredTypes: [],
        selectedAbsenceType: null,
        selectedType: null
    }),
    computed:
    {
        user: function () {
            return this.$store.getters["auth/user"];
        },
        limitHeight() { return this.windowHeight - 220 },
    },
    created() {
        this.selectedCompany = this.user.TCO_COMPANY_PK;
        this.createHeader();
    },
    methods: {
        async prepareCommonData() {
            let parentCodes = [
                "SWZN001", "SWZN002"
            ];
            let listCommonCode = await this._getCommonCode2(parentCodes, this.user.TCO_COMPANY_PK);
            this.lstAbsenceType = listCommonCode[0];
            this.lstType = listCommonCode[1];

            // this.lstAbsenceType.push({ CODE: 'ALL', NAME: this.$t('select_all') });

            // this.selectedAbsenceType = "ALL";
            // this.selectedAbsenceType2 = "ALL";
            // this.selectedAbsenceType3 = "ALL";

            // this.lstType = [
            //     { CODE: "1", NAME: this.$t("company_pay") },
            //     { CODE: "2", NAME: this.$t("company_unpay") },
            //     { CODE: "3", NAME: this.$t("insurance_pay") },
            //     { CODE: "4", NAME: this.$t("insurance_unpay") },
            //     { CODE: "5", NAME: this.$t("permission") },
            //     { CODE: "6", NAME: this.$t("non_permission") },
            //     { CODE: "ALL", NAME: this.$t("select_all") },
            // ]


        },
        OnchangeCompany() {
            console.log("Selected AbsenceType:", this.selectedAbsenceType);
            console.log("All Types:", JSON.stringify(this.lstType));
            this.selectedType = null;
            if (this.selectedAbsenceType) {
                this.filteredTypes = this.lstType.filter(type => {
                    console.log("Checking type:", JSON.stringify(type));
                    let result;
                    switch (this.selectedAbsenceType) {
                        case "VE-ANTA":
                            result = ["VE-ANTA-2", "ENG-ANTA-QR", "ENG-ANTA-QR2", "VE-ANTA",].includes(type.CODE);
                            break;
                        case "JUDAL":
                            result = type.CODE === "VL";
                            break;
                        case "FORTRA":
                            result = type.CODE === "FT";
                            break;
                        case "AMZ01":
                            result = type.CODE === "FAMZ01";
                            break;
                        default:
                            console.log("Unhandled AbsenceType:", this.selectedAbsenceType);
                            result = false;
                    }
                    console.log(`Type ${type.CODE} result:`, result);
                    return result;
                });
            } else {
                this.filteredTypes = [];
            }
            console.log("Filtered Types:", JSON.stringify(this.filteredTypes));
        },
        OnchangeFactory() {
            if (!this.selectedType) return;
            let tabIdx;
            switch (this.selectedType) {
                case "VE-ANTA":
                    tabIdx = 0;
                    break;
                case "ENG-ANTA-QR":
                case "ENG-ANTA-QR2":
                    tabIdx = 1;
                    break;
                case "VE-ANTA-2":
                    tabIdx = 2;
                    break;
                case "VL":
                    tabIdx = 3;
                    break;
                case "FT":
                    tabIdx = 4;
                    break;
                case "FAMZ01":
                    tabIdx = 5;
                    break;
                default:
                    tabIdx = 0;
            }
            this.$refs.tabs.activeTabIndex = tabIdx;
            this.$refs.tabs.activateOnlyTab = tabIdx;
        },
        async createHeader() {
            await this.prepareCommonData();
            this.header = [
                { field: "PRODUCT_CODE", width: 120, title: ("produt_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "PRODUCT_NAME", width: 150, title: "product_name", alignment: "left", type: "text", visible: true },
                { field: "COLOR_NAME", width: 100, title: "color_name", alignment: "left", type: "text", visible: true },
                { field: "UPPER_NAME", width: 115, title: ("upper_name"), alignment: "left", type: "text", visible: true },
                { field: "OUTSOLE", width: 100, title: ("outsole"), alignment: "left", type: "text", visible: true },
                { field: "BARCODE_EAN", width: 160, title: ("barcode_ean"), alignment: "left", visible: true, allowEditing: true, },
                { field: "OGAC_DATE", width: 120, title: ("ogac_date"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_CODE", width: 90, title: ("size_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_US", width: 95, title: ("size_us"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_UK", width: 95, title: ("size_uk"), alignment: "left", type: "text", visible: true },
                { field: "SIZE_CHN", width: 95, title: ("size_chn"), alignment: "left", type: "text", visible: true, allowEditing: true, },
                { field: "SIZE_EUR", width: 120, title: ("size_eur"), alignment: "left", type: "text", visible: true, allowEditing: true },

                { field: "NATION", width: 100, title: "nation", alignment: "left", type: "text", visible: true },
                { field: "QR_NAME", width: 115, title: ("qr_name"), alignment: "left", type: "text", visible: true },
                { field: "PICTURE_NAME", width: 100, title: ("picture_name"), alignment: "left", type: "text", visible: true },
                { field: "INNER_BOX_CODE", width: 160, title: ("inner_box_code"), alignment: "left", visible: false, allowEditing: true, },
                { field: "ID_QR_CODE", width: 180, title: ("id_qr_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "PROCESSING_TECHNOLOGY", width: 160, title: ("processing_techology"), alignment: "left", type: "text", visible: true },
                { field: "STT3", width: 60, title: ("stt"), alignment: "left", type: "text", visible: true, allowEditing: true, },
                { field: "TONG", width: 80, title: ("tong"), alignment: "left", type: "text", visible: true, allowEditing: true },

                { field: "STT2", width: 60, title: "stt2", alignment: "left", type: "text", visible: true },
                { field: "TONG2", width: 80, title: ("tong2"), alignment: "left", type: "text", visible: true },
                { field: "deli_date", width: 100, title: ("deli_date"), alignment: "left", type: "text", visible: true },
                { field: "PO_NO", width: 160, title: ("po_no"), alignment: "left", visible: false, allowEditing: true, },
                { field: "ORDER_NO", width: 90, title: ("order_no"), alignment: "left", visible: true, allowEditing: true, },
                { field: "COUNT_DUPPLICATE", width: 30, title: ("count_dupplicate"), alignment: "left", type: "text", visible: true },

            ];


            this.header2 = [
                { field: "PRODUCT_CODE", width: 120, title: ("produt_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "PRODUCT_NAME", width: 150, title: "product_name", alignment: "left", type: "text", visible: true },
                { field: "COLOR_NAME", width: 100, title: "color_name", alignment: "left", type: "text", visible: true },
                { field: "UPPER_NAME", width: 115, title: ("upper_name"), alignment: "left", type: "text", visible: true },
                { field: "OUTSOLE", width: 100, title: ("outsole"), alignment: "left", type: "text", visible: true },
                { field: "BARCODE_EAN", width: 160, title: ("barcode_ean"), alignment: "left", visible: true, allowEditing: true, },
                { field: "OGAC_DATE", width: 120, title: ("ogac_date"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_CODE", width: 90, title: ("size_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_US", width: 95, title: ("size_us"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_UK", width: 95, title: ("size_uk"), alignment: "left", type: "text", visible: true },
                { field: "SIZE_CHN", width: 95, title: ("size_chn"), alignment: "left", type: "text", visible: true, allowEditing: true, },
                { field: "SIZE_EUR", width: 120, title: ("size_eur"), alignment: "left", type: "text", visible: true, allowEditing: true },

                { field: "NATION", width: 100, title: "nation", alignment: "left", type: "text", visible: true },
                { field: "QR_NAME", width: 115, title: ("qr_name"), alignment: "left", type: "text", visible: true },
                { field: "PICTURE_NAME", width: 100, title: ("picture_name"), alignment: "left", type: "text", visible: true },
                { field: "INNER_BOX_CODE", width: 160, title: ("inner_box_code"), alignment: "left", visible: false, allowEditing: true, },
                { field: "ID_QR_CODE", width: 180, title: ("id_qr_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "PROCESSING_TECHNOLOGY", width: 160, title: ("processing_techology"), alignment: "left", type: "text", visible: true },
                { field: "STT3", width: 60, title: ("stt"), alignment: "left", type: "text", visible: true, allowEditing: true, },
                { field: "TONG", width: 80, title: ("tong"), alignment: "left", type: "text", visible: true, allowEditing: true },

                { field: "STT2", width: 60, title: "stt2", alignment: "left", type: "text", visible: true },
                { field: "TONG2", width: 80, title: ("tong2"), alignment: "left", type: "text", visible: true },
                { field: "deli_date", width: 100, title: ("deli_date"), alignment: "left", type: "text", visible: true },
                { field: "PO_NO", width: 160, title: ("po_no"), alignment: "left", visible: false, allowEditing: true, },
                { field: "ORDER_NO", width: 90, title: ("order_no"), alignment: "left", visible: true, allowEditing: true, },
                { field: "COUNT_DUPPLICATE", width: 30, title: ("count_dupplicate"), alignment: "left", type: "text", visible: true },

            ];

            this.header3 = [
                { field: "PRODUCT_CODE", width: 120, title: ("produt_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "PRODUCT_NAME", width: 150, title: "product_name", alignment: "left", type: "text", visible: true },
                { field: "COLOR_NAME", width: 100, title: "color_name", alignment: "left", type: "text", visible: true },
                { field: "UPPER_NAME", width: 115, title: ("upper_name"), alignment: "left", type: "text", visible: true },
                { field: "OUTSOLE", width: 100, title: ("outsole"), alignment: "left", type: "text", visible: true },
                { field: "BARCODE_EAN", width: 160, title: ("barcode_ean"), alignment: "left", visible: true, allowEditing: true, },
                { field: "OGAC_DATE", width: 120, title: ("ogac_date"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_CODE", width: 90, title: ("size_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_US", width: 95, title: ("size_us"), alignment: "left", visible: true, allowEditing: true, },
                { field: "SIZE_UK", width: 95, title: ("size_uk"), alignment: "left", type: "text", visible: true },
                { field: "SIZE_CHN", width: 95, title: ("size_chn"), alignment: "left", type: "text", visible: true, allowEditing: true, },
                { field: "SIZE_EUR", width: 120, title: ("size_eur"), alignment: "left", type: "text", visible: true, allowEditing: true },

                { field: "NATION", width: 100, title: "nation", alignment: "left", type: "text", visible: true },
                { field: "QR_NAME", width: 115, title: ("qr_name"), alignment: "left", type: "text", visible: true },
                { field: "PICTURE_NAME", width: 100, title: ("picture_name"), alignment: "left", type: "text", visible: true },
                { field: "INNER_BOX_CODE", width: 160, title: ("inner_box_code"), alignment: "left", visible: false, allowEditing: true, },
                { field: "ID_QR_CODE", width: 180, title: ("id_qr_code"), alignment: "left", visible: true, allowEditing: true, },
                { field: "PROCESSING_TECHNOLOGY", width: 160, title: ("processing_techology"), alignment: "left", type: "text", visible: true },
                { field: "STT3", width: 60, title: ("stt"), alignment: "left", type: "text", visible: true, allowEditing: true, },
                { field: "TONG", width: 80, title: ("tong"), alignment: "left", type: "text", visible: true, allowEditing: true },

                { field: "STT2", width: 60, title: "stt2", alignment: "left", type: "text", visible: true },
                { field: "TONG2", width: 80, title: ("tong2"), alignment: "left", type: "text", visible: true },
                { field: "deli_date", width: 100, title: ("deli_date"), alignment: "left", type: "text", visible: true },
                { field: "PO_NO", width: 160, title: ("po_no"), alignment: "left", visible: false, allowEditing: true, },
                { field: "ORDER_NO", width: 90, title: ("order_no"), alignment: "left", visible: true, allowEditing: true, },
                { field: "COUNT_DUPPLICATE", width: 30, title: ("count_dupplicate"), alignment: "left", type: "text", visible: true },

            ];
            this.header4 = [
                { field: "PROGRAM_CATEGORY", width: 130, title: "Program_Category", alignment: "left", type: "text", fixed: "true", visible: true },
                { field: "PRODUCT_CODE", width: 115, title: "Style_Code", alignment: "left", type: "text", visible: true, fixed: "true" },
                { field: "PRODUCT_NAME", width: 120, title: "Style_Name", alignment: "left", type: "text", visible: true, fixed: "true" },
                { field: "GRAPHIC_CODE", width: 115, title: "Graphic_Code", alignment: "left", visible: true, allowEditing: true, fixed: "true" },
                { field: "PRIMARY_COLOR", width: 260, title: "Primary_Color", alignment: "left", visible: true, allowEditing: true },
                { field: "LEAGUE", width: 95, title: "League", alignment: "left", visible: true, allowEditing: true },
                { field: "TEAM_NAME", width: 95, title: "Team_Name", alignment: "left", type: "text", visible: true },
                { field: "PLAYER_NUMBER", width: 110, title: "Player_Number", alignment: "right", type: "number", visible: true, allowEditing: true },
                { field: "PLAYER_NAME", width: 110, title: "Player_Name", alignment: "center", type: "text", visible: true },
                { field: "BRAND", width: 100, title: "Brand", alignment: "left", type: "text", visible: true },
                { field: "GENDER", width: 75, title: "Gender", alignment: "left", type: "text", visible: true },
                { field: "AGE_GROUP", width: 95, title: "Age_Group", alignment: "left", type: "text", visible: true },
                { field: "MATERIAL_CONTENT", width: 220, title: "Material_Content", alignment: "left", type: "text", visible: true },
                { field: "COUNTRY_OF_ORIGIN", width: 125, title: "Country_of_Origin", alignment: "left", visible: true, allowEditing: true },
                { field: "VENDOR_CODE", width: 160, title: "Vendor_Product_Code", alignment: "left", visible: true, allowEditing: true },
                { field: "UPC_CODE", width: 160, title: "UPC_Code", alignment: "right", visible: true, allowEditing: true },
                { field: "SIZE_NUM", width: 50, title: "Size", alignment: "right", visible: true, allowEditing: true },
                { field: "US", width: 50, title: "US", alignment: "right", type: "number", visible: true },
                { field: "UK", width: 50, title: "UK", alignment: "right", type: "number", visible: true, allowEditing: true },
                { field: "EURO", width: 50, title: "EURO", alignment: "right", type: "number", visible: true },
                { field: "CM", width: 50, title: "CM", alignment: "right", type: "number", visible: true },
                { field: "QTY", width: 95, title: "Qty", alignment: "right", type: "number", visible: true },
                { field: "COST_PRICE", width: 95, title: "Cost", alignment: "right", type: "text", visible: true, allowEditing: true, format: "0.00" },
                { field: "RETAIL_PRICE", width: 75, title: "Retail", alignment: "right", type: "number", visible: true, format: "0.00" }
            ];
            this.header5 = [
                { field: "PROGRAM_CATEGORY", width: 130, title: "Program_Category", alignment: "left", type: "text", fixed: "true", visible: true },
                { field: "PRODUCT_CODE", width: 115, title: "Style_Code", alignment: "left", type: "text", visible: true, fixed: "true" },
                { field: "PRODUCT_NAME", width: 120, title: "Style_Name", alignment: "left", type: "text", visible: true, fixed: "true" },
                { field: "GRAPHIC_CODE", width: 115, title: "Graphic_Code", alignment: "left", visible: true, allowEditing: true, fixed: "true" },
                { field: "PRIMARY_COLOR", width: 260, title: "Primary_Color", alignment: "left", visible: true, allowEditing: true },
                { field: "LEAGUE", width: 95, title: "League", alignment: "left", visible: true, allowEditing: true },
                { field: "TEAM_NAME", width: 95, title: "Team_Name", alignment: "left", type: "text", visible: true },
                { field: "PLAYER_NUMBER", width: 110, title: "Player_Number", alignment: "right", type: "number", visible: true, allowEditing: true },
                { field: "PLAYER_NAME", width: 110, title: "Player_Name", alignment: "center", type: "text", visible: true },
                { field: "BRAND", width: 100, title: "Brand", alignment: "left", type: "text", visible: true },
                { field: "GENDER", width: 75, title: "Gender", alignment: "left", type: "text", visible: true },
                { field: "AGE_GROUP", width: 95, title: "Age_Group", alignment: "left", type: "text", visible: true },
                { field: "MATERIAL_CONTENT", width: 220, title: "Material_Content", alignment: "left", type: "text", visible: true },
                { field: "COUNTRY_OF_ORIGIN", width: 125, title: "Country_of_Origin", alignment: "left", visible: true, allowEditing: true },
                { field: "VENDOR_CODE", width: 160, title: "Vendor_Product_Code", alignment: "left", visible: true, allowEditing: true },
                { field: "UPC_CODE", width: 160, title: "UPC_Code", alignment: "right", visible: true, allowEditing: true },
                { field: "SIZE_NUM", width: 50, title: "Size", alignment: "right", visible: true, allowEditing: true },
                { field: "US", width: 50, title: "US", alignment: "right", type: "number", visible: true },
                { field: "UK", width: 50, title: "UK", alignment: "right", type: "number", visible: true, allowEditing: true },
                { field: "EURO", width: 50, title: "EURO", alignment: "right", type: "number", visible: true },
                { field: "CM", width: 50, title: "CM", alignment: "right", type: "number", visible: true },
                { field: "QTY", width: 95, title: "Qty", alignment: "right", type: "number", visible: true },
                { field: "COST_PRICE", width: 95, title: "Cost", alignment: "right", type: "text", visible: true, allowEditing: true, format: "0.00" },
                { field: "RETAIL_PRICE", width: 75, title: "Retail", alignment: "right", type: "number", visible: true, format: "0.00" }
            ];
            this.header6 = [
                { field: "PO_NO", width: 130, title: "PO_NO", alignment: "left", type: "text", fixed: "true", visible: true },
                { field: "PRODUCT_CODE", width: 140, title: "SKU", alignment: "left", type: "text", visible: true, fixed: "true" },
                { field: "PRODUCT_NAME", width: 140, title: "FNSKU", alignment: "left", type: "text", visible: true, fixed: "true" },
                { field: "QTY", width: 90, title: "QTY", alignment: "right", visible: true, allowEditing: true, fixed: "true" },
                { field: "STT", width: 90, title: "STT", alignment: "right", type: "text", fixed: "true", visible: true },
                { field: "TONG", width: 90, title: "tong", alignment: "right", type: "text", visible: true, fixed: "true" },
                { field: "STT2", width: 90, title: "STT2", alignment: "right", type: "text", visible: true, fixed: "true" },
                { field: "TONG2", width: 90, title: "TONG2", alignment: "right", visible: true, allowEditing: true, fixed: "true" },
                { field: "IMPORT_DATE", width: 120, title: "Import_date", alignment: "right", visible: true, allowEditing: true },
            ];

        },


        async onSearch(p_search) {

            if (this.txtAccCD_NM != "") {
                let tabIdx = this.$refs.tabs.getActiveTabIndex();
                let pa = [
                    this.selectedAbsenceType,
                    this.selectedType,
                    this.selectedFromDate.replace("-", ""),
                    this.selectedToDate.replace("-", ""),
                    this.txtAccCD_NM,
                    this.showOnlyWithOgacDate ? 'Y' : 'N',
                ];
                const dsoConfig = [
                    { selpro: 'SW_SEL_SWRM002_ANTA_CHN', gridRef: 'idGrid' },
                    { selpro: 'SW_SEL_SWRM002_ANTA_CHN', gridRef: 'idGrid2' },
                    { selpro: 'SW_SEL_SWRM002_ANTA_CHN', gridRef: 'idGrid3' },
                    { selpro: 'SW_SEL_SWRM001_JUDAL', gridRef: 'idGrid4' },
                    { selpro: 'SW_SEL_SWRM001_UNITUS_FORTRA', gridRef: 'idGrid5' },
                    // { selpro: 'SW_SEL_SWRM001_AMAZON', gridRef: 'idGrid6' },
                    { selpro: 'SW_SEL_SWNK100_ORDER', gridRef: 'idGrid6' },
                ];

                if (tabIdx >= 0 && tabIdx < dsoConfig.length) {
                    const { selpro, gridRef } = dsoConfig[tabIdx];
                    const dso = {
                        type: 'grid',
                        selpro,
                        para: pa,
                    };
                    this.$refs[gridRef].onSearch(dso);
                }
            }
            else {
                alert("pls,input PO No to search!");
                return;
            }
        }




        // async onSearch2(p_search) {
        //     //let pa = p_search;
        //     /* pa.push(this.selectedAbsenceType2);
        //      pa.push(this.selectedType2);
        //      pa.push(this.selectedFromDate2);
        //      pa.push(this.selectedToDate2);*/

        //     let pa = [
        //         this.selectedAbsenceType2,
        //         this.selectedType2,
        //         this.selectedFromDate2.replace("-", ""),//this.txtPartnerCD_NM,
        //         this.selectedToDate2.replace("-", ""),
        //         this.txtAccCD_NM
        //     ];

        //     const dso = {
        //         type: 'grid',
        //         selpro: 'SW_SEL_SWRM001_ANTA_ENG_QR',
        //         para: pa
        //     }

        //     this.$refs.idGrid2.onSearch(dso);
        // },

        // async onSearch3(p_search) {
        //     let pa = p_search;
        //     pa.push(this.selectedAbsenceType3);
        //     pa.push(this.selectedType3);
        //     pa.push(this.selectedFromDate3);
        //     pa.push(this.selectedToDate3);


        //     const dso = {
        //         type: 'grid',
        //         selpro: 'hr_sel_1211050_summary',
        //         para: pa
        //     }

        //     this.$refs.idGrid3.onSearch(dso);
        // },
    }


}
</script>
