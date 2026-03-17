<template>
  <v-container fluid class="px-0 pt-0">
    <v-row align="center" class="px-2">
      <v-col cols="12" lg="2" class="px-1">
        <BaseSelect :outlined="true"   item-value="PK" item-text="TEXT" :label="$t('Item')" :lstData="companyList" v-model="selectedCompany" @change="onChangeCompany" > </BaseSelect>
      </v-col>
	  <v-col cols="12" lg="2" class="px-1">
        <BaseSelect :outlined="true"   item-value="PK" item-text="TEXT" :label="$t('factory')" :lstData="factoryList" v-model="selectedFactory" > </BaseSelect> 
      </v-col>
	  <v-col cols="12" lg="2" class="px-1 ">
		<BaseDatePicker start v-model="selectedFromDate" outlined  :label="$t('from')"  class="px-0"></BaseDatePicker> 
	  </v-col>
	  <v-col cols="12" lg="2" class="px-1 ">
		<BaseDatePicker end v-model="selectedToDate" outlined  :label="$t('to')"  class="px-0"></BaseDatePicker>
	  </v-col>
	  <v-col cols="12" lg="2" class="px-1 ">
		<BaseInput :outlined="true"   :label="$t('item_description')" v-model="search_item_description" @keyPressEnter="onSearch" ></BaseInput>
	  </v-col>
	  
	  <v-col cols="12" lg="1" class="px-1 ">
		<BaseButton btn_type="icon" icon_type="search" :btn_text="$t('search')" @onclick="onSearch"  />
	  </v-col>
	  <v-col cols="12" lg="1" class="px-1 ">
		<BaseButton icon_type="excel" :btn_text="$t('excel')" :disabled="isProcessing" @onclick="onReport2"/>
	  </v-col>	
	   </v-row>
	  <v-row align="center" class="px-2">
      
      <!--v-col cols="12" lg="3" class="text-right">
        <v-row no-gutters>
          
          <BaseButton btn_type="icon" icon_type="add" :btn_text="$t('add')" @onclick="onAdd"  />
          <BaseButton btn_type="icon" icon_type="save" :btn_text="$t('save')" @onclick="onProcessConfirm('SAVE_DATA')"  />
          <BaseButton btn_type="icon" icon_type="delete" :btn_text="$t('delete')" @onclick="onProcessConfirm('DELETE_DATA')"  />
        </v-row>
      </v-col-->
    </v-row>
	 <DataGridView ref="idGrid" 
                    column-resizing-mode="widget" 
                    :auto_load="false" select_mode="MultipleHideBox" 
                    :max_height="this.windowHeight * 0.75"                    
                    sel_procedure="SW_SEL_SWSO720_NOCACHE" 
                    upd_procedure="SW_UPD_SWSO420_01"
                    @onRowPrepared = "onRowPrepared_0"
                    :filter_paras="[this.selectedCompany, this.selectedFactory, this.selectedFromDate, this.selectedToDate, this.search_item_description]" 
					:update_paras="[
									'PK',
									'CONTAINER_NAME',
									'CONTAINER_NAME_02',
									'CUST_NAME_ENG',
									'ORDERDATE',
									'Z_REQ_DELIVERY_DATE',
									'DELIVERY_DATE_SW',
									'ORDERNO',
									'STYLE_NO',
									'COLOR',
									'SIZES',
									'KIND',
									'QTY',
									'TOTAL_QTY',
									'CBM',
									'UNIT',
									'DESCRIPTION',
									'LABEL_TYPE_02'
								  ]"					
                    :header="header1"            
                    />                     
  </v-container>  
</template> 






<script>
  import HRBasicGrid from '@/components/part/10/controls/hr_grid.vue';
  import HRBasicFilter from '@/components/part/10/controls/hr_basic_filter.vue';
  import EmployeeDialog from '@/components/dialog/EmployeeDialog';

  import commonDialog from '@/components/dialog/CommonCodeDialog';
    import Swal from 'sweetalert2/dist/sweetalert2.js'
  import 'sweetalert2/src/sweetalert2.scss'

  export default {
    layout: 'default',
    middleware: 'user',

    components: { 
      'hr-grid' :HRBasicGrid ,
      'hr-basic-filter' :HRBasicFilter ,
      'employee-dialog':EmployeeDialog,
      'common-code-dialog' : commonDialog
    },

    data: () => ({
      employeeDialog: false,
      commonCodeDialog:false,
      formList:[],
      header1:[],
	  headerGrid01:[],
      rowNum:0,

      companyList: [],
      selectedCompany:'',
	  
	  factoryList: [], 
	  selectedFactory:'',

      search_item_description :'',
      searchReport:'',
	  
	  selectedFromDate:'', 
	  selectedToDate:'',

      workingDataRow:'',
      parentCode:'',

      filterDatas:[],
      filterCommon:[],
	  
			   
      dso : {
          type: 'grid',
          selpro: 'SW_SEL_SWSO720_NOCACHE',
          updpro: 'SW_UPD_SW10140',
          elname:[
            "_rowstatus", 'PK','IMPORT_DATE', 'COMPANY','PO_NO','STYLE_NO','TYPE_SHOES','OGAC','ZIP_CODE','SIZES','SIZE_CM','GENDER','PRICE_01','PRICE_02','QTY'
          ],
          requirecol:[
            'COMPANY', 'PO_NO', 'STYLE_NO', 'OGAC'
          ]
        },

    }),
    mounted()
	{
		console.log(this)
	},
    computed:
    {
      user: function()
      {
          return this.$store.getters["auth/user"];
      },
      limitHeight() { return 650 },
     
    },

    created() {
      //this.selectedCompany = " ";//this.user.TCO_COMPANY_PK;
      this.getCompanyList();

      //this.createHeader();
	  this.initView();
	  
    },


   
    methods: {

        async getCompanyList() {
            const dso = {
            type: 'list',
            selpro: 'sw_sel_list_company',
            para: ["DMX"]//ALL
            }
            const result = await this._dsoCall(dso, 'select', false)
            if (result) {
            this.companyList = result;
            } else {
            this.companyList = []
            }
        },
        async onChangeCompany() {
            this.bizPlaceList = [];
            const dso_bizplace_list = {
                type: 'list',
                selpro: 'sw_sel_factory',
                para: [this.selectedCompany, this.user.PK]
            }
            this.factoryList = await this._dsoCall(dso_bizplace_list, 'select', false)
            if (this.factoryList.length > 0) {
                 //this.selectedFactory="";
            }
        },
        async prepareCommonData(){
            await  this.getCompanyList();
        },

initView() {
                this.headerGrid01 = 
                [
					{dataField: "COMPANY",caption: this.$t("COMPANY"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "IMPORT_DATE",caption: this.$t("IMPORT_DATE"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "PO_NO",caption: this.$t("PO_NO"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "STYLE_NO",caption: this.$t("STYLE_NO"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "TYPE_SHOES",caption: this.$t("TYPE_SHOES"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "OGAC",caption: this.$t("OGAC"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "ZIP_CODE",caption: this.$t("ZIP_CODE"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "SIZES",caption: this.$t("SIZES"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "SIZE_CM",caption: this.$t("SIZE_CM"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "GENDER",caption: this.$t("GENDER"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "PRICE_01",caption: this.$t("PRICE_01"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "PRICE_02",caption: this.$t("PRICE_02"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "QTY",caption: this.$t("QTY"),allowEditing: false,allowMerge: false,width: 120},
					{dataField: "ISTOTAL",caption: this.$t("ISTOTAL"),allowEditing: false,allowMerge: false,width: 120},
					
               ];
               this.header1 = [...this.headerGrid01];                              
            },
			
        

        async onProcessConfirm(action) {
            // this.actionProcess = action;
            //this.actionDialog = true;

            let promise = Swal.fire({
            icon: 'question',
            title: this.$t('do_you_want_to' + '_' + action.toLowerCase()),
            showCancelButton: true,
            confirmButtonText: this.$t("yes"),
            cancelButtonText: this.$t("no")
            }).then((result) => {
            if (result.isConfirmed) {
                if(action === "SAVE_DATA") {
                    this.onSave();
                } else if(action === "DELETE_DATA") {
                    this.onDelete();
                }
            }
            });

            await promise;
        },

        async onSearch() {

            this.$refs.idGrid.loadData();  
        },


      
        onAdd(){
            let newRow = {
                PK: 0,
                USE_YN: 'Y',
                TCO_COMPANY_PK: this.selectedCompany,
                _rowstatus: 'i'
            };

            this.$refs.idGrid.onAdd(newRow);
        },
      

        onDelete(){
            let pa = [this.selectedCompany, this.searchForm, this.searchReport];
            this.dso.para = pa;

            this.$refs.idGrid.onDelete(this.dso);
        },

        async onSave() {
            let pa = [this.selectedCompany, this.searchForm, this.searchReport];
            this.dso.para = pa;

            this.$refs.idGrid.onSave(this.dso);

        },
		//==================================================
		onRowPrepared_0(e) {
		  if (e.rowType === "data") {
			if (e.rowType === "data") {
			  if (e.data.ISTOTAL === 1) {
				e.rowElement.style.fontWeight = "bold"
		        e.rowElement.style.background = "#FFE599";
				//e.rowElement.style.color = "RED";
				
			  } 
			}
		  }
    },
       //==============================================
	   
	 
//---onprint----------------------------------
	async onReport2() { 
        let p_param = [this.selectedCompany, this.selectedFactory, this.selectedFromDate, this.selectedToDate, this.search_item_description];
        let report_no = "01";
        let report_path = "";
        let report_name = "";   
        let report_name_ext = "xlsx";        
        let excel = [];

       
	let report = "rpt_swso720_order_inquiry";
			//rpt_swso410_EC_Carelabel_02
      try{
	  //alert(p_param);
        this._ExcelSaveAs(await this.$axios.$get('/dso/makereport', {responseType: "blob", params: {
          template: "report/sw/10/" + report + ".xlsx",
          excel: JSON.stringify([{
            insertRange: [{
              range: "A1:AJ1", proc: "SW_SEL_SWSO720_NOCACHE", params: [...p_param]//SW_SEL_SW10110_export_custom
            }],
            insertRows: [{
				startRow: 3, proc: "SW_SEL_SWSO720_NOCACHE", params: [...p_param], stringColumns: [ "STYLE_NO","ORDERNO"], subStyle: { font : {   bold: true   } , fill: {
                                        type: 'pattern',
                                        pattern:'solid',
                                        fgColor : { argb: 'FFE599'},
                                        bgColor : { argb: 'FFE599'}
                                      } }  
              //startRow: 8, proc: "SW_SEL_SW10090_REPORT_FACT_DT", params: [...p_param]
            }]
          }]),
          convert: "xlsx"}
        }), report + "." + "xlsx");
      } catch (e) {
        this.showNotification("danger", this.$t("fail_to_export_report"), "", 4000);
      }
	  
       
      },
	 print() {},
    //--------------end--report----------------------------
	   /*changeBackground(row, columnfield, value,rowdata) {
            try {
                let colName = columnfield;
                let compareCol = null;
                if(colName.startsWith("M_")) compareCol = columnfield.replace("M_","");
                else compareCol = "M_" + columnfield;
				//alert(rowdata[compareCol]);
                //if( compareCol && rowdata[colName] && rowdata[colName] !== rowdata[compareCol]  ) {
					//let str_aa=rowdata[compareCol];
					//alert(value);
				if(value === "SUB TOTAL:" || value === "TOTAL:") {	
                    return "cellChanged1211070";
                }
                return this.cellClassStatus(rowdata);
            } catch {}
            
        },*/


    } 


  }
</script>
<style>
    .cellChanged1211070 {
        background-color: #ffb640 !important;
    }
</style>
