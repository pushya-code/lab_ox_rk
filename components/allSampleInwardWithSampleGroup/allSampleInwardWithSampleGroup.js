var selectedRequests =[]
var sampleTypes = [];
var testList = [];
var layoutFields = [];
var currentRecordObj = {};
var currentFieldData = [];
var currentSampleLayoutFields = [];
var currentPrintFormatList = [];
var currentRequestItemList = [];
var currentSampleList = [];
var currentParameterItemList = [];
var currentTransformerCoreList = [];
var currentRequestData = {};
var currentRequestId = '';
var currentRequestItemId = '';
var currentRequestCustomerEmail = '';
var currentRequestReferenceNumber = '';
var currentRequestItemPrice;
var newSampleRowIndex = 0 ; 
var btnClicked = '';
var btnClicked2 = '';
var uploadPath = '';
var documentsList = [];

JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/sampletypes/lookup'), callbackForSampleType);
var condition = {
    "fields" : "Name;Sequence;",
    "conditions" : [``],
    "logic" : ""
};
JSUTIL.callAJAXPost('/data/LabService/list',JSON.stringify(condition),callbackForGetTests);
JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/request_layout_fields'), callbackForRequestLayoutFields);

$('#allServiceRequestTable').empty();
var innerHtml = '';
$.each(recordList, function(i, val){
    innerHtml +=  '<tr>' +
    '<td><div class="checkbox" style="margin-top:0px;margin-bottom:0px;"><input class="selectRequestChkbox" type="checkbox" name="' + val.id + '"><label></label></div></td>' + 
    '<td class="itemNum"><a href="javascript:void(0)" class="selectRequestBtn" id="' + val.id + '">' + val.referenceNumber + '</a></td>' + 
    '<td>' + val.customer.name + '</td>' + 
    '<td>' + JSUTIL.getDate(val.receivedDate) + '</td>' +
    '<td>' + val.sampleType + '</td>' + 
    '<td>' + val.sampleId + '</td>' + 
    '<td>';
    if(val.requestStatus === 'New' || val.requestStatus === 'Rejected' || val.requestStatus === 'Training'){
        innerHtml += '<span class="label" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'QC' || val.requestStatus === 'QC Planning' || val.requestStatus === 'QC Analysis'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'QC Complete'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Awaiting Approval' || val.requestStatus == 'Awaiting Authorization'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Approved'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Invoiced'){
        innerHtml += '<span class="label label-info" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Sample Rejected'){
        innerHtml += '<span class="label label-danger" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Cancelled'){
        innerHtml += '<span class="label label-danger" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    }
    innerHtml += '</td>' +
    '<td>' + val.requestTotal + '</td>' + 
    '</tr>';
});
$('#allServiceRequestTable').append(innerHtml);
JSUTIL.reinitializeDataTable();

$(document).ready(function(){
    $('.select2').select2();
    $('.statusControlBtn').hide();
    var url = new URL(window.location.href);
    var id = url.searchParams.get('id'); 
    if (id) {
        setTimeout(function () {
            var btn = $('#allServiceRequestTable .selectRequestBtn[id="' + id + '"]');
            if (btn.length) {
                btn.trigger('click');
            } else {
                console.warn("Button with id " + id + " not found.");
            }
        }, 300);;
    }
    $('.newRequestBtn').on('click', function() {
        var url = new URL(window.location.href);
        if (url.searchParams.has('id')) {
            url.searchParams.delete('id');
            history.replaceState(null, '', url.pathname + url.search);
        }
        $('#newRequestPanel').show();
        $('#editRequestPanel').hide();
        $('#allRequestPanel').hide();
    });
    $('#allServiceRequestTable').on('click', '.selectRequestChkbox', function() {
        var currentId = $(this).attr('name');
        if($(this).is(':checked')) {
            selectedRequests.push(currentId);
        }
        else {
            var tempList = [];
            $.each(selectedRequests, function(i, val) {
                if(val !== currentId) {
                    tempList.push(val);
                }
            });
            selectedRequests = tempList;
        }
    });
    $('.cloneFromRequestBtn').on('click', function() {
        if(selectedRequests.length == 0) {
            JSUTIL.buildErrorModal('Please select a request to clone.');
        } else if(selectedRequests.length > 1) {
            JSUTIL.buildErrorModal('You have selected multiple requests. Please select only one request.');
        } else {
            JSUTIL.callAJAXPost(JSUTIL.getUrl('/lb/clone'), JSON.stringify(selectedRequests[0]), cloneRequestCallback);
        }
    });
    $('.createInvoiceFromRequestsBtn').on('click', function() {
        if(selectedRequests.length == 0) {
            JSUTIL.buildErrorModal('Please select at least one request.');
        } else {
            JSUTIL.callAJAXPost(JSUTIL.getUrl('/lb/invoices'), JSON.stringify(selectedRequests), createInvoiceCallback);
        }
    });
    $('#sampleTypeFilter').on('change', function() {
        if($(this).val() === 'Add New') {
            JSUTIL.redirectTo('/app/lab/sample_groups');
        }
        else {
            $('.dataTables').DataTable().draw();
        }
    });
    $('#sampleStatusFilter').on('change', function() {
        $('.dataTables').DataTable().draw();
    });
   $('#allServiceRequestTable').on('click', '.selectRequestBtn', function() {
        btnClicked2 = "selectRequestBtn";
        JSUTIL.startSpinner();
        $('.createInvoiceFromRequestsBtn').hide();
        var currentId = $(this).attr('id');
        currentRequestId = currentId;
        
        if (window.location.href.indexOf('?id=') === -1) {
            window.history.pushState({}, '', window.location.href + '?id=' + currentId);
        } else {
            var newUrl = window.location.href.replace(/(\?id=)(\d+)/, '$1' + currentId);
            window.history.pushState({}, '', newUrl);
        }
        
        var postUrl = JSUTIL.getUrl('/lb/request_data?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, populateRequestData);
        
        // Variable to track current request status
        var currentRequestStatus = null;
        
        $.each(recordList, function(i, val) {
            if(currentId.indexOf(val.id) >= 0) {
                currentRequestStatus = val.requestStatus; // Store the status
                currentRecordObj = val;
                if(val.customer) {
                    var postUrl = JSUTIL.getUrl('/sales/customer/contacts?id=' + val.customer.id);
                    JSUTIL.callAJAXGet(postUrl, getEditAccountContactsCallback, null);
                }
                if(val.customer.Email) {
                    currentRequestCustomerEmail = val.customer.Email;
                }
                $('#editSamplesBtn').hide();
                if(val.requestStatus === 'New' || val.requestStatus === 'Sample Rejected'){
                    $('#createJobCardBtn').show();
                    $('#sendToQcBtn').show();
                    $('.recordEditBtn').show();
                    $('.statusControlBtn').show();
                    $('#deleteRequestBtn').show();
                    $('#editSamplesBtn').show();
                    if(companySetting.includes('hard_delete_request')){
                        $('#hardDeleteRequestBtn').show();
                    }
                } else if( val.requestStatus === 'Rejected'){
                    $('.recordEditBtn').show();
                    $('.statusControlBtn').show();
                    if(companySetting.includes('hard_delete_request')){
                        $('#hardDeleteRequestBtn').show();
                    }
                } else if(val.requestStatus === 'QC' || val.requestStatus === 'QC Planning'){
                    $('#createJobCardBtn').show();
                    $('#deleteRequestBtn').show();
                    $('#editSamplesBtn').hide();
                } else if(val.requestStatus === 'QC Complete' || val.requestStatus === 'Approved'){
                    $('#printAnalysisReportBtn').show();
                    $('#emailAnalysisReportBtn').show();
                    $('#invoiceBtnGroup').show();
                    $('#createInvoiceBtn').show();
                    $('#deleteRequestBtn').show();
                    $('#downloadPdfBtn').show();
                    $('#editSamplesBtn').hide();
                } else if(val.requestStatus === 'Invoiced'){
                    $('#printAnalysisReportBtn').show();
                    $('#emailAnalysisReportBtn').show();
                } else if(val.requestStatus === 'Awaiting Approval'){
                    $('#deleteRequestBtn').hide();
                    $('.labControlBtn').hide();
                }
                if(companySetting.includes('audit_trails')){
                    $('#auditTrailBtn').show();
                }
                if(companySetting.includes('modify_request_after_review')){
                    $('#sendToQcAgainBtn').show();
                    $('.recordEditBtn').show();
                    $('.statusControlBtn').show();
                    if(companySetting.includes('hard_delete_request')){
                        $('#hardDeleteRequestBtn').show();
                    }
                }
                if(companySetting.includes('generate_ulr_in_inward')){
                    $('#printGenerateULRBtn').show();
                }
                if(companySetting.includes('show_analysis_witnesses')){
                    $('#analysisWitnessTab').show();
                    $('#transformerCoresTab').show();
                }
                return;
            }
        });
        
        resetSamplePanelState();
        var statusesToHide = ['QC', 'QC Planning', 'QC Complete', 'Invoiced','Awaiting Approval','Rejected','Approved','Awaiting Authorization'];
        if (statusesToHide.includes(currentRequestStatus)) {
            $('#editSamplesBtn').hide();
            $('#editSamplesBtn').css('display', 'none');
            $('#editSamplesBtn').attr('style', 'display: none !important;');
        }
        
        // Use setTimeout to ensure it runs after any other delayed operations
        setTimeout(function() {
            if (statusesToHide.includes(currentRequestStatus)) {
                $('#editSamplesBtn').hide();
                $('#editSamplesBtn').css('display', 'none');
                $('#editSamplesBtn').attr('style', 'display: none !important;');
            }
        }, 100);
        
        $('#editRequestPanel').show();
        $('#newRequestPanel').hide();
        $('#allRequestPanel').hide();
    });
    $(document).off('keyup', '.selectSearchInputAutoComplete2').on('keyup', '.selectSearchInputAutoComplete2', function() {
        let searchParam = $(this).val();
        let fieldName = $(this).parent().find('.selectSearchInputAutoCompleteId2').attr('name');
        let searchUrl = $(this).parent().find('.selectSearchInputAutoCompleteId2').attr('aria-description');
        if(searchParam.length > 2) {
            var getUrl = '/' + searchUrl + '?searchParam=' + searchParam;
            JSUTIL.callAJAXGet(getUrl, getSearchAutoCompleteCallback2, null, fieldName);
        }
    });
    $.fn.dataTable.ext.search.push(
        function( settings, data, dataIndex ) {
            var filterVal = $('#sampleTypeFilter').val();
            var filterVal2 = $('#sampleStatusFilter').val();

            var colVal = data[4];
            var colVal2 = data[6];

            if (( colVal == '' || filterVal == '' || colVal.indexOf(filterVal) >= 0 ) &&
                ( colVal2 == '' || filterVal2 == '' || (colVal2.indexOf(filterVal2) >= 0 && colVal2.length === filterVal2.length) )
                )
            {
                return true;
            }
            return false;
        }
    );
});
function getSearchAutoCompleteCallback2(response, fieldName) {
    console.log(response);
    console.log(fieldName);
    $('.selectSearchInputAutoCompleteId2[name="' + fieldName + '"]').parent().find('.selectSearchInputAutoComplete2').typeahead('destroy');
    $('.selectSearchInputAutoCompleteId2[name="' + fieldName + '"]').parent().find('.selectSearchInputAutoComplete2').typeahead({
        source: response,
        updater: function(selection) {
            $('.selectSearchInputAutoCompleteId2[name="' + fieldName + '"]').val(selection.id);
            $('.selectSearchInputAutoCompleteId2[name="' + fieldName + '"]').parent().find('.selectSearchInputAutoComplete2').typeahead('val','');
            return selection.name;
        }
    });
    $('.selectSearchInputAutoCompleteId2[name="' + fieldName + '"]').parent().find('.selectSearchInputAutoComplete2').typeahead('lookup');
}
function callbackForSampleType(objList){
    sampleTypes = objList;
    $('#sampleTypeFilter').empty();
    var innerHtml = '<option value="">All</option>';
    $.each(objList, function(i, val) {
        innerHtml += '<option value="' + val.name + '">' + val.name + '</option>';
    });
    innerHtml += '<option value="Add New">+ Add New</option>';
    $('#sampleTypeFilter').append(innerHtml);
}
function callbackForGetTests(response){
    let sortedTest =  Object.values(response).sort((a, b) => {
        return a.sequence - b.sequence;
    });
    testList = sortedTest;
}
function callbackForRequestLayoutFields(objList){
    console.log(objList);
    layoutFields = objList;
    var innerHtml = LAYOUT.buildLayout(objList, 'form', 'newRequestFieldInput', 'layoutRenderer_form');
    $('#layoutRenderer_form').append(innerHtml);
    var innerHtml2 = LAYOUT.buildLayout(objList, 'form', 'editRecordInput', 'layoutRenderer_editForm');
    $('#layoutRenderer_editForm').append(innerHtml2);
    $(".select2").select2();
    JSUTIL.reinitializeInputTypes();
}
function populateRequestData(objList) {
    JSUTIL.startSpinner();
    console.log(objList); 
    currentFieldData = objList.fieldDataList;
    currentPrintFormatList = objList.printFormatList;
    currentSampleList = objList.sampleList;
    currentRequestData = objList.request;
    currentTransformerCoreList = objList.transformerCores;
    currentRequestReferenceNumber = objList.request.referenceNumber;
    callbackAfterGetAnalyisWitness(objList.witnesses);
    callbackAfterGetTransformerCore(objList.transformerCores);
    $('#editRequestTitle').text('Request - ' + objList.request.referenceNumber);
    $('#editRequestStatus').text(objList.request.requestStatus);
    $('.editRecordInput[name="ReceivedDate"]').val(JSUTIL.getDate(objList.request.receivedDate));
    $('#editCustomerIdField').val(objList.request.customer.id); 
    $('#editRequestAccountInput').val(objList.request.customer.name); 
    if(objList.request.contact != '') {
        $('.editRecordInput[name="Contact.Id"]').val(objList.request.contact.id);
        $('.editRecordInput[name="Contact.Id"]').parent().find('.select2-selection__rendered').text(objList.request.contact.firstName + ' ' + objList.request.contact.lastName);
    }
    if (objList.request.ulrNumber) {
        $("#urlDisplay").text("ULR: " + objList.request.ulrNumber + "");
        $('#printGenerateULRBtn').attr('disabled', 'disabled');
    }
    $('#createdDateInput').val(JSUTIL.getDateTime(objList.request.createdDate));
    $('#modifiedDateInput').val(JSUTIL.getDateTime(objList.request.modifiedDate));
    $('#editRequestId').val(objList.request.id);
    $('#requestTotal').text('Request Total: ' + objList.request.requestTotal);
    $('#editRequestSampleTypeSelect').empty();
    var typeSet = new Set();
    var innerHtml = '<option value="">--none--</option>';
    $.each(objList.sampleList, function(i, val) {
        if (val.type && !typeSet.has(val.type)) {
            typeSet.add(val.type);
            innerHtml += `<option value="${val.type}">${val.type}</option>`;
        }
    });
    $('#editRequestSampleTypeSelect').append(innerHtml);
    $('#sampleSelectionForParameters').empty();
    $('#sampleSelectionForFieldData').empty();
    $('.newCoreInput[name="sample.id"]').empty();
    var innerHtml2 = '<option value="">--none--</option>';
    $.each(objList.sampleList, function(i,val){
        innerHtml2 += `<option value="${val.id}">${val.sampleId}</option>` // FIXED: Removed extra quote
    });
    $('#sampleSelectionForParameters').append(innerHtml2);
    $('#sampleSelectionForFieldData').append(innerHtml2);
    var innerHtml3 = '<option value="">--none--</option>';
    $.each(objList.sampleList, function(i,val){
        innerHtml3 += `<option value="${val.id}">${val.sampleId}</option>` // FIXED: Removed extra quote
    });
    $('.newCoreInput[name="sample.id"]').append(innerHtml3);
    $('#printBtnGroup').empty();
    var innerHtml4 = ``; // FIXED: Changed variable name to avoid conflict
    $.each(objList.printFormatList, function(i,val){
        innerHtml4 += `<li><a href="javascript:void(0)" class="printRequestBtn" id="${val.id}"> ${val.name} </a></li>`
    });
    $('#printBtnGroup').append(innerHtml4);
    var postUrlDocument = JSUTIL.getUrl('/data/upload/documents?referenceNumber=' + encodeURIComponent(currentRequestReferenceNumber));
    console.log(postUrlDocument);
    JSUTIL.callAJAXGet(postUrlDocument, callbackAfterDocument3);
    populateLayoutFields(layoutFields);
}
function populateLayoutFields(layoutFields){
    $.each(layoutFields, function (i, field) {
        let currentFieldVal = currentRequestData[JSUTIL.lowerCaseFirstLetter(field.name)];
        if (!field.type || (field.type.indexOf('Text') >= 0 || field.type.indexOf('Number') >= 0)) {
            $('.editRecordInput[name="' + field.name + '"]').val(currentFieldVal);
        }
        else if (field.type && field.type.indexOf('Date') >= 0 && field.type.indexOf('DateTime') < 0) {
            $('.editRecordInput[name="' + field.name + '"]').val(JSUTIL.getDate(currentFieldVal));
        }
        else if (field.type && field.type.indexOf('DateTime') >= 0) {
            $('.editRecordInput[name="' + field.name + '"]').val(JSUTIL.getDateTime(currentFieldVal));
        }
        else if (field.type && field.type.indexOf('Picklist') >= 0) {
            $('.editRecordInput[name="' + field.name + '"]').select2('val', currentFieldVal);
        }
    });
    if(btnClicked === "recordEditBtn"){
        $('.editRecordInput').removeAttr('disabled');
    } else{
        $('.editRecordInput').attr('disabled', 'disabled');
    }
    JSUTIL.stopSpinner();
}
function callbackAfterGetAnalyisWitness(objList){
    $('#allAnalysisWitnessTable').empty();
    $.each(objList, function (i, val) {
        var innerHtml = '<tr class="newItemEntry" name="'+ val.id +'">' + 
            '<td><div class="checkbox" style="margin:0;"><input class="deleteItemCreatedEntryRow" type="checkbox" name="' + val.id + '"><label></label></div></td>'+
            '<td><input type="text" name="lastName" class="form-control newItemInput" value="' + val.lastName + '" readonly/></td>' +
            '<td><input type="text" name="designation" class="form-control newItemInput" value="' + val.designation + '" readonly/></td>' +
            '<td><input type="text" name="location" class="form-control newItemInput" value="' + val.location + '" readonly/></td>' +
            '</tr>';
        $('#allAnalysisWitnessTable').append(innerHtml);
    });
}
function callbackAfterDocument3(response) {
    console.log(response, "doc");
    documentsList = response;
    let document = response.find(doc => doc.type === 'Analysis Report');
    if (!document) {
        document = response.find(doc => doc.type === 'analysis_report');
    }
    if (document) {
        uploadPath = document.path;
    }
    if (documentsList) {
        var innerHtml4 = "";
        $('#allDocumentsTable').empty();
        $.each(documentsList, function (i, val4) {
            let sizeInKB = (val4.size / 1024).toFixed(2);
            var documentId = val4.id;
            innerHtml4 += '<tr>'+
            '<td>';
            innerHtml4 += '<button type="button" class="btn btn-info deleteTrSelect downloadReceiptBtn" id="' + val4.path + '" name="' + val4.contentType + '" data-document-id="' + documentId + '" data-document-url="' + val4.url + '"><i class="fa fa-download"></i></button> ';
            if (!val4.isLocked) {
                innerHtml4 += '<button type="button" class="btn btn-danger deleteTrSelect deleteDocumentEntryRow" name="' + val4.id +'"><i class="fa fa-trash"></i></button>';
            }
            
            innerHtml4 += '</td>'+
            '<td>' + val4.name +'</td>'+
            '<td>' + sizeInKB +' KB</td>'+
            '</tr>';
        });
        $('#allDocumentsTable').append(innerHtml4);
    }
    $('#allDocumentsTable').on('click', '.deleteDocumentEntryRow', function () {
        console.log("we");
        currentDocId = $(this).attr('name');
        elementToDelete = $(this).parent().parent();
        MODALUTIL.deleteConfirmModal(deletedocCallback);
    });
    $('.downloadReceiptBtn').on('click', function() {
    var documentId = $(this).data('document-id'); 
    docxName = $(this).data('document-url'); 
    currentDownloadInfo = {
        originalFileName: $(this).closest('tr').find('td:nth-child(2)').text().trim(),
        downloadedFileName: null,
        downloadPath: $(this).attr('id'), // This contains val4.path
        downloadType: $(this).attr('name'), // This contains val4.contentType
        downloadTimestamp: new Date().toISOString(),
        documentId: documentId
    };
    
    console.log('Download Initiated:', JSON.stringify(currentDownloadInfo, null, 2));
    var getUrl = JSUTIL.getUrl('/data/upload/download?path=' + encodeURIComponent(currentDownloadInfo.downloadPath));
    JSUTIL.callAJAXGet(getUrl, getFormCallback);
});
}
function getFormCallback(response) {
    console.log('Download Callback Initiated');
    
    // For PDF files, the response should be base64 encoded
    var mimeType = currentDownloadInfo.downloadType || 'application/pdf';
    
    // Create data URL for the file
    var dataUrl = 'data:' + mimeType + ';base64,' + response;
    
    // Generate filename if not already set
    if (!currentDownloadInfo.downloadedFileName) {
        currentDownloadInfo.downloadedFileName = generateDownloadedFileName(
            currentDownloadInfo.originalFileName
        );
    }
    
    // Update docxName for global reference
    docxName = currentDownloadInfo.downloadedFileName;
    
    // Update document record on server
    const dataToSend = {
        url: currentDownloadInfo.downloadedFileName
    };
    var documentId = currentDownloadInfo.documentId;
    JSUTIL.callAJAXPost('/data/Document/update/' + documentId, JSON.stringify(dataToSend), urlCallback);

    // Create and trigger download
    var a = document.createElement('a');
    a.href = dataUrl;
    a.download = currentDownloadInfo.downloadedFileName;
    a.style.display = 'none';
    
    // Add to DOM, click, then remove
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    console.log('Download Information:', JSON.stringify(currentDownloadInfo, null, 2));
}
function generateDownloadedFileName(originalFileName) {
    var timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    var fileExtension = originalFileName.split('.').pop();
    var baseName = originalFileName.replace('.' + fileExtension, '');
    return baseName + '_' + timestamp + '.' + fileExtension;
}

// Callback for URL update (if not already defined)
function urlCallback(response) {
    console.log('Document URL updated:', response);
}
function deletedocCallback() {
    var postUrl = JSUTIL.getUrl('/data/upload/delete?id=' + Number(currentDocId));
    JSUTIL.callAJAXGet(postUrl, deletedocCompleteCallback)
}
function deletedocCompleteCallback() {
    elementToDelete.remove();
    location.reload();
}
function callbackAfterGetTransformerCore(objList){
    $('#allTransformerCoresTable').empty();
    $.each(objList, function (i, val) {
        var innerHtml = '<tr class="newCoreItemEntry" name="'+ val.id +'">' +
            '<td><button type="button" class="btn btn-danger deleteTrSelect deleteCoreSelect" name="' + val.id + '" style="margin-right: 5px;"><i class="fa fa-trash "></i></button>' +
            '<button type="button" class="btn btn-warning deleteTrSelect editCoreSelect" name="' + val.id + '" style="margin-right: 5px;"><i class="fa fa-pencil" style="color:white;"></i></button>' +
            '<button class="btn btn-white deleteTrSelect core_expand-btn" name="' + val.id + '"><i class="fa fa-chevron-down"></i></button>' + 
            '<button class="btn btn-white deleteTrSelect core_contract-btn" name="' + val.id + '" style="display: none;"><i class="fa fa-chevron-up"></i></button></td>'+
            '<td>' + val.name + '</td>' +
            '<td>' + val.ratedBurden + '</td>' +
            '<td>' + val.accuracyClass + '</td>' +
            '<td>' + val.averageLoadFactor + '</td>' +
            '<td>' + val.minKneePointVoltage + '</td>' +
            '<td>' + val.maxIext + '</td>' +
            '<td>' + val.maxRct + '</td>' +
            '<td>' + val.adoptedRatio + '</td>' +
            '<td>' + val.sample.sampleId + '</td></tr>';
            if(val.ratios != ''){
                var coreRatios = JSON.parse(val.ratios);
                innerHtml += `<tr class="coreRatioRow" name="${val.id}" style="display:none;">
                <td colspan="10"><div class="row">
                <div class="col-sm-6"><h4>Core Ratios</h4></div>
                <div class="col-sm-6"></div>
                <div class="col-sm-12">
                <div class="table-responsive">
                <table class="table table-bordered table-hover">
                <thead><tr>
                <th>Name</th><th>Value</th>
                </tr></thead>
                <tbody>`;
                $.each(coreRatios, function(i, ratio){
                    innerHtml += `<tr><td>${ratio.name}</td><td>${ratio.value}</td></tr>`
                })
                innerHtml += `</tbody></table></div></div></div></td></tr>`
            }
        $('#allTransformerCoresTable').append(innerHtml);
    });
}
function cloneRequestCallback(data) {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/lb/request?id=' + data);
}
function createInvoiceCallback(data) {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/app/sales_cloud/invoices?id=' + data);
}