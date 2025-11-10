var selectedRequests =[]
var sampleTypes = [];
var testList = [];
var layoutFields = [];
var currentFieldData = [];
var currentLayoutFields = [];
var currentSampleLayoutFields = [];
var currentPrintFormatList = [];
var currentRequestItemList = [];
var currentSampleList = [];
var currentFieldDataReadings = [];
var currentParameterItemList = [];
var currentTransformerCoreList = [];
var currentRequestData = {};
var currentRequestId = '';
var currentRequestItemId = '';
var currentRequestCustomerEmail = '';
var currentRequestItemPrice;
var newSampleRowIndex = 0 ; 
var currentRequestReferenceNumber = '';
var uploadPath = '';
var documentsList = [];

JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/sampletypes/lookup'), callbackForSampleType);
JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/services/all'), callbackForGetTests);

$('#allServiceRequestTable').empty();
var innerHtml = '';
$.each(recordList, function(i, val){
    innerHtml +=  '<tr>' +
    '<td><div class="checkbox" style="margin-top:0px;margin-bottom:0px;"><input class="selectRequestChkbox" type="checkbox" name="' + val.id + '"><label></label></div></td>' + 
    '<td class="itemNum"><a href="javascript:void(0)" class="selectRequestBtn" id="' + val.id + '">' + val.referenceNumber + '</a></td>' + 
    '<td>' + val.customer.name + '</td>' + 
    '<td>' + JSUTIL.getDate(val.receivedDate) + '</td>' +
    '<td>' + val.sampleType + '</td>' + 
    '<td>';
    if(val.requestStatus === 'New' || val.requestStatus === 'Rejected' || val.requestStatus === 'Training'){
        innerHtml += '<span class="label" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'QC' || val.requestStatus === 'QC Planning' || val.requestStatus === 'QC Analysis'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'QC Complete'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Awaiting Approval'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Approved'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Invoiced'){
        innerHtml += '<span class="label label-info" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'Sample Rejected' || val.requestStatus === 'Cancelled'){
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
        }, 200);;
    }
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
    $.fn.dataTable.ext.search.push(
        function( settings, data, dataIndex ) {
            var filterVal = $('#sampleTypeFilter').val();
            var filterVal2 = $('#sampleStatusFilter').val();

            var colVal = data[4];
            var colVal2 = data[5];

            if (( colVal == '' || filterVal == '' || colVal.indexOf(filterVal) >= 0 ) &&
                ( colVal2 == '' || filterVal2 == '' || (colVal2.indexOf(filterVal2) >= 0 && colVal2.length === filterVal2.length) )
                )
            {
                return true;
            }
            return false;
        }
    );
    $('.newRequestBtn').on('click', function() {
        var url = new URL(window.location.href);
        if (url.searchParams.has('id')) {
            url.searchParams.delete('id');
            history.replaceState(null, '', url.pathname + url.search);
        }
        $('#newRequestSampleTypeSelect').val('').trigger('change'); // Sample Group
        $('#requestAccountInput').val(''); // Customer text field
        $('#customerIdField').val('');     // Hidden Customer ID
        $('#requestContactInput').val('').trigger('change'); // Contact
        $('#contactId').val('');        
        $('#newRequestSampleTypeSelect').empty();
        $('#addSamplesTableHeader').empty();
        $('#addSamplesTable').empty();
        innerHtml = '<option value="">--none--</option>';
        $.each(sampleTypes, function(i, val) {
            innerHtml += '<option value="' + val.name + '">' + val.name + '</option>';
        });
        $('#newRequestSampleTypeSelect').append(innerHtml);
        $("#addSamplesTableHeader").append('<tr><th></th><th>Sample Quantity</th><th>Unit</th></tr>');
        buildTableBody();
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
    $('#allServiceRequestTable').on('click', '.selectRequestBtn', function() {
        JSUTIL.startSpinner();
        $('.cloneFromRequestBtn').hide();
        $('.createInvoiceFromRequestsBtn').hide();
        var currentId = $(this).attr('id');
        currentRequestId = currentId;
        if (window.location.href.indexOf('?id=') === -1) {
            window.history.pushState({}, '', window.location.href + '?id=' + currentId);
        } else {
            var newUrl = window.location.href.replace(/(\?id=)(\d+)/, '$1' + currentId);
            window.history.pushState({}, '', newUrl);
        }
        $('#editRequestSampleTypeSelect').empty();
        innerHtml = '<option value="">--none--</option>';
        $.each(sampleTypes, function(i, val) {
            innerHtml += '<option value="' + val.name + '">' + val.name + '</option>';
        });
        $('#editRequestSampleTypeSelect').append(innerHtml);
        var postUrl = JSUTIL.getUrl('/lb/request_data?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, populateRequestData);
        $.each(recordList, function(i, val) {
            if(currentId.indexOf(val.id) >= 0) {
                if(val.customer) {
                    var postUrl = JSUTIL.getUrl('/sales/customer/contacts?id=' + val.customer.id);
                    JSUTIL.callAJAXGet(postUrl, getEditAccountContactsCallback, null);
                }
                if(val.customer.Email) {
                    currentRequestCustomerEmail = val.customer.Email;
                }
                if(val.requestStatus === 'New' || val.requestStatus === 'Sample Rejected'){
                    $('#createJobCardBtn').show();
                    $('#sendToQcBtn').show();
                    $('.labSampleEditBtn').show();
                    $('.statusControlBtn').show();
                    if(companySetting.includes('hard_delete_request')){
                        $('#hardDeleteRequestBtn').show();
                    }
                } else if( val.requestStatus === 'Rejected'){
                    $('.labSampleEditBtn').show();
                    $('.statusControlBtn').show();
                    if(companySetting.includes('hard_delete_request')){
                        $('#hardDeleteRequestBtn').show();
                    }
                } else if(val.requestStatus === 'QC'){
                    $('#createJobCardBtn').show();
                } else if(val.requestStatus === 'QC Complete' || val.requestStatus === 'Approved'){
                    $('#printAnalysisReportBtn').show();
                    $('#emailAnalysisReportBtn').show();
                    $('#createInvoiceBtn').closest('.btn-group').find('.dropdown-toggle').show(); // Show parent dropdown button
                    $('#createInvoiceBtn').show();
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
                    $('.labSampleEditBtn').show();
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
        $('#editRequestPanel').show();
        $('#newRequestPanel').hide();
        $('#allRequestPanel').hide();
    });
});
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
    testList = response;
}
function buildTableBody(layoutFields){
    var innerHtml = '';
    for(let i=0; i<3; i++) {
        innerHtml += '<tr class="newSampleEntry" data-row-index="'+ newSampleRowIndex +'"><td><button type="button" class="btn btn-danger deleteTrSelect deleteSampleEntryRow"><i class="fa fa-trash "></i></button>'
                + '<button type="button" class="btn btn-white deleteTrSelect selectSampleTest" style="margin-left: 5px;"><i class="fa fa-flask"></i></button></td>'
                + '<td><input type="number" name="Quantity" class="form-control requestSample" /></td>'
                + '<td><select class="select2 form-control requestSample" name="Unit" required><option value="">--none--</option>'; 
        $.each(uomList, function(i, val){
            innerHtml += '<option value="' + val.name + '">' + val.name + ' (' + val.description + ')' + '</option>';
        })
        innerHtml += '</select></td>';
        innerHtml += LAYOUT.buildLayout(layoutFields, 'table',  'requestSample', null);
        innerHtml += '</tr>';
        newSampleRowIndex++;
    }
    $('#addSamplesTable').append(innerHtml);
    $('.datetimepicker').datetimepicker({
        useCurrent: false,
        format: 'YYYY-MM-DD HH:mm'
    });
    $(".select2").select2();
    JSUTIL.reinitializeInputTypes();
}
function populateRequestData(objList) {
    console.log(objList); 
    currentRequestReferenceNumber = objList.request.referenceNumber;
    currentFieldData = objList.fieldDataList;
    currentLayoutFields = objList.layoutFields;
    currentSampleLayoutFields = objList.sampleLayout;
    currentPrintFormatList = objList.printFormatList;
    currentRequestItemList = objList.requestLineItems;
    currentSampleList = objList.sampleList;
    currentRequestData = objList.request;
    currentTransformerCoreList = objList.transformerCores;
    callbackAfterGetAnalyisWitness(objList.witnesses);
    callbackAfterGetTransformerCore(objList.transformerCores);
    JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/testing/all_field_data_readings?id=' + currentRequestId), callBackAfterGetFieldDataReading);
    var postUrlDocument = JSUTIL.getUrl('/data/upload/documents?referenceNumber=' + encodeURIComponent(currentRequestReferenceNumber));
    console.log(postUrlDocument);
    JSUTIL.callAJAXGet(postUrlDocument, callbackAfterDocument3);
    $('#editRequestTitle').text('Request - ' + objList.request.referenceNumber);
    $('#editRequestStatus').text(objList.request.requestStatus);
    $('.editRecordInput[name="ReceivedDate"]').val(JSUTIL.getDate(objList.request.receivedDate));
    $('#editCustomerIdField').val(objList.request.customer.id); 
    $('#editRequestAccountInput').val(objList.request.customer.name); 
    if(objList.request.contact != '') {
        $('.editRecordInput[name="Contact.Id"]').val(objList.request.contact.id);
        $('.editRecordInput[name="Contact.Id"]').parent().find('.select2-selection__rendered').text(objList.request.contact.name);
    }
    if(objList.request.sampleType != '') {
        $('.editRecordInput[name="SampleType"]').select2('val', objList.request.sampleType);
    }
    if (objList.request.ulrNumber) {
        $("#urlDisplay").text("ULR: " + objList.request.ulrNumber + "");
        $('#printGenerateULRBtn').attr('disabled', 'disabled');
    }
    $('#createdDateInput').val(JSUTIL.getDateTime(objList.request.createdDate));
    $('#modifiedDateInput').val(JSUTIL.getDateTime(objList.request.modifiedDate));
    $('#editRequestId').val(objList.request.id);
    $('#requestTotal').text('Request Total: ' + objList.request.requestTotal);
    $('#sampleSelectionForParameters').empty();
    $('#sampleSelectionForFieldData').empty();
    $('.newCoreInput[name="sample.id"]').empty();
    var innerHtml2 = '<option value="">--none--</option>';
    $.each(objList.sampleList, function(i,val){
        innerHtml2 += `<option value="${val.sampleId}">${val.sampleId}</option>'`
    });
    $('#sampleSelectionForParameters').append(innerHtml2);
    $('#sampleSelectionForFieldData').append(innerHtml2);
    var innerHtml3 = '<option value="">--none--</option>';
    $.each(objList.sampleList, function(i,val){
        innerHtml3 += `<option value="${val.id}">${val.sampleId}</option>'`
    });
    $('.newCoreInput[name="sample.id"]').append(innerHtml3);
    $('#printBtnGroup').empty();
    var innerHtml3 = `<li><a href="javascript:void(0)" id="printJobcardBtn"> Jobcard </a></li>
        <li><a href="javascript:void(0)" id="printRawDataSheetBtn"> Raw Data Sheet </a></li>
        <li><a href="javascript:void(0)" id="printSampleRequestBtn">Test Request Form</a></li>`;
        console.log(innerHtml);
    $('#printBtnGroup').append(innerHtml3);
}
function buildEditFieldsFromLayout(response) {
    // Clear any existing dynamic fields first
    $('#layoutRenderer_editForm .dynamic-field').remove();
    
    if(response.layoutFields && response.layoutFields.length > 0) {
        var innerHtml = LAYOUT.buildLayout(response.layoutFields, 'form', 'editRecordInput', 'layoutRenderer_editForm');
        
        // Add a class to identify dynamic fields for easy removal
        var $dynamicContent = $(innerHtml).addClass('dynamic-field');
        $('#layoutRenderer_editForm').append($dynamicContent);
        
        $(".select2").select2();
        JSUTIL.reinitializeInputTypes();
        populateLayoutFields(response.layoutFields);
        
        // Check if we're in edit mode and enable fields accordingly
        if(isInEditMode) {
            enableAllEditFields();
        }
    }
    
    // Always build sample table header with basic fields
    $('#allSamplesTableHeader').empty();
    var headerHtml = '<tr><th></th><th>Sample Id</th><th>Quantity</th>';
    
    // Add additional columns if sampleLayout exists
    if(response.sampleLayout && response.sampleLayout.length > 0) {
        $.each(response.sampleLayout, function(i, val){
            headerHtml += `<th>${val.label}</th>`;
        });
    }
    headerHtml += '</tr>';
    $('#allSamplesTableHeader').append(headerHtml);
    
    // Always build sample table - pass sampleLayout (could be null/empty)
    buildSampleEditFieldsFromLayout(response.sampleLayout);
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
function urlCallback(response) {
    console.log('Document URL updated:', response);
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
    if(btnClicked === "labSampleEditBtn"){
        $('.editRecordInput').removeAttr('disabled');
    } else{
        $('.editRecordInput').attr('disabled', 'disabled');
    }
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

    // Make AJAX call to download the file
    var getUrl = JSUTIL.getUrl('/data/upload/download?path=' + encodeURIComponent(currentDownloadInfo.downloadPath));
    JSUTIL.callAJAXGet(getUrl, getFormCallback);
});
}
function deletedocCallback() {
    var postUrl = JSUTIL.getUrl('/data/upload/delete?id=' + Number(currentDocId));
    JSUTIL.callAJAXGet(postUrl, deletedocCompleteCallback)
}
function deletedocCompleteCallback() {
    elementToDelete.remove();
    location.reload();
}
function buildSampleEditFieldsFromLayout(sampleLayout) {
    // Always clear the sample table first
    $('#allSamplesTable').empty();
    
    if(!currentSampleList || currentSampleList.length === 0) {
        // Even if no samples, show empty message or return gracefully
        // You might want to show a "No samples available" message here
        return;
    }
    
    var innerHtml = '';
    var canEditSamples = (currentRequestData && 
                         (currentRequestData.requestStatus === 'New' || 
                          currentRequestData.requestStatus === 'Rejected' || 
                          currentRequestData.requestStatus === 'Sample Rejected'));
    
    $.each(currentSampleList, function(i, val) {
        innerHtml += `<tr class="sampleLayoutTr_${val.id}"><td>`;
        
        // Delete button control - only enabled for New, Rejected, and Sample Rejected status
        if(canEditSamples) {
            innerHtml += '<button type="button" class="btn btn-danger deleteTrSelect deleteSampleSelect" name="' + val.id + '" data-can-delete="true"><i class="fa fa-trash"></i></button>';
        } else {
            innerHtml += '<button type="button" class="btn btn-default deleteTrSelect deleteSampleSelect" disabled="disabled" name="' + val.id + '" data-can-delete="false"><i class="fa fa-trash"></i></button>';
        }
        
        // Always show basic fields: Sample ID and Quantity
        innerHtml += `</td>
            <td class="editSampleInput" name="SampleId">${val.sampleId}<br><span>${val.type}</span></td>
           <td style="display: flex; align-items: center; width: 100%;">
                <input class="form-control editSampleInput editSampleInputQty" style="flex: 0 0 100px; max-width: 100px;" value="${val.quantity}" name="Quantity" readonly />
                <span class="editSampleInput" name="Unit" style="margin-left: 8px; white-space: nowrap;">${val.unit}</span>
            </td>`;

        
        // Add additional layout fields only if sampleLayout exists and has items
        if(sampleLayout && sampleLayout.length > 0) {
            innerHtml += LAYOUT.buildLayout(sampleLayout, 'table', 'editSampleInput');
        }
        
        innerHtml += '</tr>';
    });
    
    $('#allSamplesTable').append(innerHtml);
    $(".select2").select2();
    JSUTIL.reinitializeInputTypes();
    
    if(sampleLayout && sampleLayout.length > 0) {
        populateSampleLayoutFields(currentSampleList);
    }
    
    // Apply edit mode restrictions based on request status but preserve delete button state
    applySampleEditRestrictions();
    
    // Debug log to check what's happening
    console.log('Request Status:', currentRequestData ? currentRequestData.requestStatus : 'undefined');
    console.log('Can Edit Samples:', canEditSamples);
    console.log('Delete buttons created:', $('.deleteSampleSelect').length);
    console.log('Delete buttons enabled:', $('.deleteSampleSelect:not([disabled])').length);
}   
function enableAllEditFields() {
    $('.editRecordInput').prop('disabled', false);
    $('.editRecordInput').prop('readonly', false);
    $('.selectSearchInputAutoComplete').prop('readonly', false);
    
    // Apply sample edit restrictions even when enabling all fields
    applySampleEditRestrictions();
}

function enableSampleEditFields() {
    // Only enable if request status allows editing
    if(currentRequestData && 
       (currentRequestData.requestStatus === 'New' || 
        currentRequestData.requestStatus === 'Rejected' || 
        currentRequestData.requestStatus === 'Sample Rejected')) {
        
        $('.editSampleInput').removeAttr('readonly');
        $('.editSampleInput').removeAttr('disabled');
        $('.editSampleInput').prop('disabled', false);
        $('.editSampleInput').prop('readonly', false);
        
        // For delete buttons, only enable those that can be deleted based on their data attribute
        $('.deleteSampleSelect[data-can-delete="true"]').prop('disabled', false);
        $('.deleteSampleSelect[data-can-delete="true"]').removeAttr('disabled');
        $('.deleteSampleSelect[data-can-delete="true"]').removeClass('btn-default').addClass('btn-danger');
        
        // Keep disabled buttons disabled
        $('.deleteSampleSelect[data-can-delete="false"]').prop('disabled', true);
        $('.deleteSampleSelect[data-can-delete="false"]').attr('disabled', 'disabled');
        $('.deleteSampleSelect[data-can-delete="false"]').removeClass('btn-danger').addClass('btn-default');
        
    } else {
        // Keep fields disabled for other statuses
        disableSampleEditFields();
    }
}

// Helper function to disable sample edit fields
function disableSampleEditFields() {
    $('.editSampleInput').attr('readonly', 'readonly');
    $('.editSampleInput').attr('disabled', 'disabled');
    $('.editSampleInput').prop('disabled', true);
    $('.editSampleInput').prop('readonly', true);
    
    // Disable delete buttons
    $('.deleteSampleSelect').prop('disabled', true);
    $('.deleteSampleSelect').removeClass('btn-danger').addClass('btn-default');
}

// New function to apply sample edit restrictions based on request status
function applySampleEditRestrictions() {
    if(currentRequestData && 
       (currentRequestData.requestStatus === 'New' || 
        currentRequestData.requestStatus === 'Rejected' || 
        currentRequestData.requestStatus === 'Sample Rejected')) {
        
        // Only enable if we're in edit mode
        if(isInEditMode) {
            enableSampleEditFields();
        } else {
            // Disable input fields but preserve delete button state based on data attribute
            $('.editSampleInput').attr('readonly', 'readonly');
            $('.editSampleInput').attr('disabled', 'disabled');
            $('.editSampleInput').prop('disabled', true);
            $('.editSampleInput').prop('readonly', true);
            
            // For delete buttons, check their data attribute instead of disabling all
            $('.deleteSampleSelect[data-can-delete="true"]').prop('disabled', false);
            $('.deleteSampleSelect[data-can-delete="true"]').removeClass('btn-default').addClass('btn-danger');
        }
    } else {
        // For all other statuses, always disable sample editing
        disableSampleEditFields();
    }
}

function populateSampleLayoutFields(sampleList) {
    if(!currentSampleLayoutFields || currentSampleLayoutFields.length === 0) {
        return; // No fields to populate
    }
    
    $.each(sampleList, function(i, val) {
        $.each(currentSampleLayoutFields, function(i, field) {
            let currentFieldVal = val[JSUTIL.lowerCaseFirstLetter(field.name)];
            let fieldSelector = '.sampleLayoutTr_' + val.id + ' .editSampleInput[name="' + field.name + '"]';
            
            if (!field.type || (field.type.indexOf('Text') >= 0 || field.type.indexOf('Number') >= 0)) {
                $(fieldSelector).val(currentFieldVal);
            }
            else if (field.type && field.type.indexOf('Date') >= 0 && field.type.indexOf('DateTime') < 0) {
                $(fieldSelector).val(JSUTIL.getDate(currentFieldVal));
            }
            else if (field.type && field.type.indexOf('DateTime') >= 0) {
                $(fieldSelector).val(JSUTIL.getDateTime(currentFieldVal));
            }
            else if (field.type && field.type.indexOf('Picklist') >= 0) {
                $(fieldSelector).select2('val', currentFieldVal);
            }
        });
    });
}
function callbackAfterGetAnalyisWitness(objList){
    $('#allAnalysisWitnessTable').empty();
    $.each(objList, function (i, val) {
        var innerHtml = '<tr class="newItemEntry" name="'+ val.id +'">' + 
            '<td><div class="checkbox" style="margin:0;"><input class="deleteItemCreatedEntryRow" type="checkbox" name="' + val.id + '"><label></label></div></td>'+
            '<td><input type="text" name="firstName" class="form-control newItemInput" value="' + val.firstName + '" readonly/></td>' +
            '<td><input type="text" name="lastName" class="form-control newItemInput" value="' + val.lastName + '" readonly/></td>' +
            '<td><input type="text" name="designation" class="form-control newItemInput" value="' + val.designation + '" readonly/></td>' +
            '</tr>';
        $('#allAnalysisWitnessTable').append(innerHtml);
    });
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
function callBackAfterGetFieldDataReading(objList){
    console.log(objList)
    currentFieldDataReadings = objList;
}
function cloneRequestCallback(data) {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/lb/request?id=' + data);
}
function createInvoiceCallback(data) {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/app/sales_cloud/invoices?id=' + data);
}
