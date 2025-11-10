var multipartFile = '';
var selectedLabSampleId = '';
var selectedFieldSampleId = '';
var currentFieldParameterId = '';
let currentCoreId = "";
let currentTestItemId = "";
var currentRecordObj = {};
let emailAttachmentPath = '/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=report';
$(document).ready(function(){
    $('#deleteWitnessItemBtn').prop('disabled', true);
    $('#deleteCoresItemBtn').prop('disabled', true);
    $('#deleteRequestBtn').on('click', function() {
        MODALUTIL.confirmationModal('Cancel Confirmation', '', 'This will cancel the sample request and you won\'t be able to see it in the list. Proceed?', deleteSampleRequestCallback);
    });
    $('#printBtnGroup').on('click', '.printRequestBtn', function() {
        var formatId = $(this).attr('id');
        var formatName = $(this).text().toLowerCase();
        var formatType = '';
        if(formatName.includes('analysis') && formatName.includes('report')){
            formatType = 'report';
        } else if(formatName.includes('jobcard')){
            formatType = 'jobcard';
        } else {
            formatType = 'other';
        }
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId + '&reportId=' + formatId + '&type=' + formatType);
    });
    $('#printBtnGroup').on('click', '#printJobcardBtn', function(){
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=jobcard');
    });
    $('.serviceSelectInput3').on('keyup', function() {
        var searchParam = $('.serviceSelectInput3').val();
        if(searchParam.length > 2) {
            var getUrl = JSUTIL.getUrl('/sales/customer/search?searchParam=' + searchParam);
            JSUTIL.callAJAXGet(getUrl, afterCustomerSearchHandle1);
        }
    });
    $('.serviceSelectInput3').typeahead({
        source: [],  
        updater: function(selection) {
            console.info(selection);
            if(selection.id) {
                $('#editCustomerIdField').val(selection.id);
                JSUTIL.startSpinner();
                var postUrl = '/sales/customer/contacts?id=' + selection.id;
                JSUTIL.callAJAXGet(postUrl, contactCustomer1, null);
            }
            return selection.name;
        }
    });
    $("#emailModalSendBtn").click(function(){
        if(uploadPath){
            $('#emailModalAttachmentPath').val(null);
            $('#emailModalUploadPath').val(uploadPath);
        }else{
            $('#emailModalAttachmentPath').val(emailAttachmentPath);
            $('#emailModalUploadPath').val(null);
        }
        console.log($('#emailModalUploadPath').val());
        var postUrl = '/email/send_single';
        var email_modal_obj = {};
        email_modal_obj['toAddress'] = $('.emailModalInput[name="toAddress"]').val();
        email_modal_obj['subject'] = $('.emailModalInput[name="subject"]').val();
        email_modal_obj['textBody'] = $('.emailModalInput[name="textBody"]').val();
        email_modal_obj['fileName'] = $('#emailModalFileName').val();
        email_modal_obj['uploadPath'] = $('#emailModalUploadPath').val();
        console.log(email_modal_obj);
        $('#sendEmailModal').modal('hide');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(email_modal_obj), email_modal_sendSuccess);
    });
    $('#printBtnGroup').on('click', '#printRawDataSheetBtn', function(){
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=rds');
    });
    $('#hardDeleteRequestBtn').on('click', function() {
        MODALUTIL.confirmationModal('Delete Confirmation', '', 'This will delete the sample request and you won\'t be able to retrieve it. Proceed?', hardDeleteSampleRequestCallback);
    });
    $('.recordEditBtn').on('click', function() {
        btnClicked = 'recordEditBtn';
        $('.updateSampleRequestBtn').show();
        $('.inputNonEdit').prop('disabled',true);
    });
    $('.updateSampleRequestBtn').on('click', function() {
        JSUTIL.startSpinner();
        JSUTIL.callAJAXFormPost('editRequestForm', saveSampleRequestUpdateCallback);
    });
    $('#auditTrailBtn').on('click', function() {
        var postUrl = JSUTIL.getUrl('/audit/trail?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, getAuditTrailCallback, null);
    });
    $('#sendToQcBtn').on('click', function () {
        // var obj = {
        //     "title": "Request Arrived at Planning",
        //     "message": `Request ${currentRequestData.referenceNumber} arrived at planning.`,
        //     "eventName": "request_status_update"
        // }
        // JSUTIL.callAJAXPost('/process/create_notification_async',JSON.stringify(obj),function(response){
        //     console.log(response);
        // })
        var postUrl = JSUTIL.getUrl('/lb/to_qc?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, toQcCallback);
    });
    $('#sendToQcAgainBtn').on('click', function () {
        var postUrl = JSUTIL.getUrl('/lb/to_qc_after_review?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, toQcCallback);
    });
    $('#printAnalysisReportBtn').on('click', function() {
        if(currentRecordObj.signedReportUploaded) {
            let latestDoc = documentsList.reduce((latest, current) => {
                let latestDateTime = new Date(latest.createdDate || latest.CreatedDate);
                let currentDateTime = new Date(current.createdDate || current.CreatedDate);
                return currentDateTime > latestDateTime ? current : latest;
            });
            console.log('Latest document datetime:', latestDoc.createdDate || latestDoc.CreatedDate);
            
            if (latestDoc && latestDoc.url) {
                let latestPath = latestDoc.url;
                console.log('Latest document path:', latestPath);
                
                JSUTIL.callAJAXGet('/onedrive/share?fileId=' + latestPath +'&userEmail='+ employeeEmail, function(response){
                    JSUTIL.callAJAXGet('/onedrive/view/'+ latestPath, function(response2){
                        console.log(response2);
                        if (response2.status === "SUCCESS" && response2.data) {
                            window.open(response2.data, '_blank');
                        } else {
                            console.error('Failed to get PDF URL:', response2.message || 'Unknown error');
                        }
                    });
                });
            } else {
                console.log('No valid document found');
                alert('No valid document found to display.');
            }
        } else {
            JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId +'&reportId=x&type=report');
        }
    });
    $('#emailAnalysisReportBtn').on('click', function() {
        $('#emailModalAttachmentPath').val('/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=report');
        $('#emailModalToAddress').val(currentRequestCustomerEmail);
        $('#sendEmailModal').modal('show');
    });
    $('#createInvoiceBtn').on('click', function() {
        var postUrl = JSUTIL.getUrl('/lb/invoice?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, createInvoiceCallback);
    });
    $('#createProformaInvoiceBtn').on('click', function() {
        var postUrl = JSUTIL.getUrl('/lb/proforma_invoice?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, createProformaInvoiceCallback);
    });
    $('#printGenerateULRBtn').on('click', function() {
        JSUTIL.startSpinner();
        var postUrl = JSUTIL.getUrl('/lb/generate_unique_number?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, callbackAfterGenerateULR, null);
    });
    $('#editRequestSampleTypeSelect').on('change', function() {
        var currentVal = $(this).val();
        $('.editRequestField').hide();
        postUrl = JSUTIL.getUrl('/lb/group_layout_fields2?sampleType=' + currentVal);
        JSUTIL.callAJAXGet(postUrl, buildSampleEditFieldsFromLayout);
        $('#allSamplesTableHeader').show();
        $('#allSamplesTable').show();
    });
    $('#addSampleBtn').on('click', function() {
        $('#newSampleTypeSelect').empty();
        innerHtml = '<option value="">--none--</option>';
        $.each(sampleTypes, function(i, val) {
            innerHtml += '<option value="' + val.name + '">' + val.name + '</option>';
        });
        $('#newSampleTypeSelect').append(innerHtml);
        $('#newSamplePanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#addSampleImageBtn').on('click', function() {
        $('#sampleSelectImagePanel').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(currentSampleList, function(i,val){
            innerHtml += `<option value="${val.sampleId}">${val.sampleId}</option>'`
        });
        $('#sampleSelectImagePanel').append(innerHtml);
        $('#sampleImagePanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#editSamplesBtn').on('click', function() {
        $('#editRequestSampleTypeSelect').prop('disabled', true);
        $('.editSampleInput').removeAttr('readonly');
        $('.editSampleInput').removeAttr('disabled');
        $('.cloneSampleSelect').removeAttr('disabled');
        $('.quickCloneSampleSelect').removeAttr('disabled');
        const canEdit = currentRequestData.requestStatus === 'New' || 
            currentRequestData.requestStatus === 'Rejected' || 
            currentRequestData.requestStatus === 'Sample Rejected';
        if (canEdit) {
            $('.deleteSampleSelect').prop('disabled', false);
            $('.cloneSampleSelect').prop('disabled', false);
            $('.quickCloneSampleSelect').prop('disabled', false);
            
            // Change delete button color to red when enabled
            $('.deleteSampleSelect').removeClass('btn-white').addClass('btn-danger');
        } else {
            // Keep buttons disabled for non-editable requests
            $('.deleteSampleSelect').prop('disabled', true);
            $('.cloneSampleSelect').prop('disabled', true);
            $('.quickCloneSampleSelect').prop('disabled', true);
        }
        $(this).hide();
        $('#editSaveSamplesBtn').show();
    });
    $('#editSaveSamplesBtn').on('click', function() {
        createSamples();
    });
    $('#allSamplesTable').on('click', '.deleteSampleSelect', function() {
        currentRequestItemId = $(this).attr('name');
        MODALUTIL.deleteConfirmModal(deleteLabSampleCallback);
    });
    $('#allSamplesTable').on('click', '.cloneSampleSelect', function() {
        let sourceId = $(this).attr('name');
        console.log(sourceId);
        const sourceSample = currentSampleList.find(s => s.id === Number(sourceId));
        let clonedSample = {};
        for (let key in sourceSample) {
            clonedSample[key] = sourceSample[key];
        }
        clonedSample.id = 'clone_' + Date.now();
        clonedSample.clonedFrom = sourceId; 
        let innerHtml = `<tr class="sampleLayoutTr cloned_row" name="${clonedSample.id}" data-cloned-from="${sourceId}"><td>
                <button type="button" class="btn btn-danger deleteTrSelect deleteSampleSelect" name="${clonedSample.id}"><i class="fa fa-trash"></i></button>
                <button type="button" class="btn btn-white deleteTrSelect cloneSampleSelect" name="${clonedSample.id}"><i class="fa fa-copy"></i></button>
                <button type="button" class="btn btn-white deleteTrSelect quickCloneSampleSelect" name="${clonedSample.id}"><i class="fa fa-arrow-down"></i></button>
            </td><td class="editSampleInput" name="SampleId"></td>`;
        innerHtml += LAYOUT.buildLayout(currentSampleLayoutFields, 'table', 'editSampleInput');
        innerHtml += '</tr>';
        $('#allSamplesTable').append(innerHtml);
        $(".select2").select2();
        JSUTIL.reinitializeInputTypes();
        populateSampleLayoutFields([clonedSample]); 
        if ($('#editSaveSamplesBtn').is(':visible')) {
        const canEdit = currentRequestData.requestStatus === 'New' || 
                       currentRequestData.requestStatus === 'Rejected' || 
                       currentRequestData.requestStatus === 'Sample Rejected';
        
        if (canEdit) {
            // Enable buttons for the newly cloned row
            $(`.deleteSampleSelect[name="${clonedSample.id}"]`).prop('disabled', false).removeClass('btn-white').addClass('btn-danger');
            $(`.cloneSampleSelect[name="${clonedSample.id}"]`).prop('disabled', false);
            $(`.quickCloneSampleSelect[name="${clonedSample.id}"]`).prop('disabled', false);
        }
    }
    });    
    $('#allSamplesTable').on('click', '.quickCloneSampleSelect', function() {
        let $currentRow = $(this).closest('tr');
        let $nextRow = $currentRow.next('tr.sampleLayoutTr');
        if ($nextRow.length === 0) return;
        $currentRow.find('.editSampleInput').each(function () {
            let fieldName = $(this).attr('name');
            if (fieldName === 'SampleId') return;
            let valueToCopy;
            if ($(this).is('input, select, textarea')) {
                valueToCopy = $(this).val();
            } else {
                valueToCopy = $(this).text();
            }
            let $nextField = $nextRow.find(`.editSampleInput[name="${fieldName}"]`);
            if ($nextField.length) {
                if ($nextField.is('select')) {
                    $nextField.val(valueToCopy).trigger('change');
                } else if ($nextField.is('input, textarea')) {
                    $nextField.val(valueToCopy);
                } else {
                    $nextField.text(valueToCopy);
                }
            }
        });
    });   
    $('#sampleSelectionForParameters').on('change', function(){
        selectedLabSampleId = $(this).val();
        var postUrl = JSUTIL.getUrl('/lb/sample_data?id='+ currentRequestId + '&sampleId=' + selectedLabSampleId);
        JSUTIL.callAJAXGet(postUrl, callbackAfterGetLabParameters);
    });
    $('#addTestsBtn').on('click', function() {
        $('#addTests_serviceSelectList').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(testList, function(i, val){
            if(val.testMethod != null){
                innerHtml += `<option value="${val.id}">${val.name} (${val.testMethod})</option>`;
            }
            else{
                innerHtml += `<option value="${val.id}">${val.name}</option>`;
            }
        });
        $('#addTests_serviceSelectList').append(innerHtml);
        if(companySetting.includes('multiple_samples_per_request')){
            $('#addTests_sampleSelectList').empty();
            var innerHtml2 = '<option value="">--none--</option>';
            $.each(currentSampleList, function(i, val){
                    innerHtml2 += `<option value="${val.id}">${val.sampleId}</option>`;
            });
            $('#addTests_sampleSelectList').append(innerHtml2);
            $('#addTests_sampleSelectListInput').show();
        }else{
            $('#addTests_sampleSelectListInput').hide();
        }
        $('#addTestsPanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#addServiceBtn').on('click', function() {
        $('#serviceSelectList').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(testList, function(i, val){
                innerHtml += `<option value="${val.id}">${val.name}</option>`;
        });
        $('#serviceSelectList').append(innerHtml);
        if(companySetting.includes('multiple_samples_per_request')){
            $('#sampleSelectList').empty();
            var innerHtml2 = '<option value="">--none--</option>';
            $.each(currentSampleList, function(i, val){
                    innerHtml2 += `<option value="${val.id}">${val.sampleId}</option>`;
            });
            $('#sampleSelectList').append(innerHtml2);
            $('#sampleSelectListInput').show();
        }else{
            $('#sampleSelectListInput').hide();
        }
        $('#newServicePanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#addParameterBtn').on('click', function() {
        $('.serviceSelectInput').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(testList, function(i, val){
                innerHtml += `<option value="${val.id}">${val.name}</option>`;
        });
        $('.serviceSelectInput').append(innerHtml);
        if(companySetting.includes('multiple_samples_per_request')){
            $('.sampleSelectInput').empty();
            var innerHtml2 = '<option value="">--none--</option>';
            $.each(currentSampleList, function(i, val){
                    innerHtml2 += `<option value="${val.id}">${val.sampleId}</option>`;
            });
            $('.sampleSelectInput').append(innerHtml2);
            $('#selectSingleParameterSampleInput').show();
        }else{
            $('#selectSingleParameterSampleInput').hide();
        }
        $('#newParameterPanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#selectParametersBtn').on('click', function() {
        $('#selectParameters_serviceSelectList').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(testList, function(i, val){
                innerHtml += `<option value="${val.id}">${val.name}</option>`;
        });
        $('#selectParameters_serviceSelectList').append(innerHtml);
        $('#selectParameterPanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#allParametersTable').on('click', '.deleteParameterSelect', function() {
        currentTestItemId = $(this).attr('name');
        MODALUTIL.deleteConfirmModal(deleteSampleRequestItemCallback);
    });
    $('#addWitnessItemRowsBtn').on('click', function() {
        var innerHtml = '<tr class="newItemEntry" name="">' +
            '<td><div class="checkbox" style="margin:0;"><input class="deleteItemCreatedEntryRow" name="" type="checkbox"><label></label></td>'+
            '<td><input type="text" name="lastName" class="form-control newItemInput"/></td>' +
            '<td><input type="text" name="designation" class="form-control newItemInput"/></td>' +
            '<td><input type="text" name="location" class="form-control newItemInput"/></td>' +
            '</tr>';
        $('#allAnalysisWitnessTable').append(innerHtml);
    });
    $('#editWitnessItemRowsBtn').on('click', function() {
        $('.newItemInput').removeAttr('readonly');
        $(this).hide();
        $('#saveWitnessItemRowsBtn').show();
        $('#addWitnessItemRowsBtn').removeAttr("disabled");
    });
    $('#saveWitnessItemRowsBtn').on('click', function() {
        let items = [];
        $('#allAnalysisWitnessTable tr.newItemEntry').each(function () {
            var witnessId = $(this).attr('name');
            let item = {
                id: witnessId,
                lastName: $(this).find('.newItemInput[name="lastName"]').val(),
                designation: $(this).find('.newItemInput[name="designation"]').val(),
                location: $(this).find('.newItemInput[name="location"]').val(),
                requestId: $('#editRequestId').val()
            };
            if (item['lastName'] !== '' && item['designation'] !== '' && item['location']){
                items.push(item);
            }
        });
        console.log(items);
        var postUrl = ('/data/AnalysisWitness/upsert_multiple');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(items), saveAnalysisWitnessesCallBack);
    });
    $('#deleteWitnessItemBtn').on('click', function(){
        let jsObj = [];
        let witnessId = '';
        $('.deleteItemCreatedEntryRow:checked').each(function() {
            witnessId = $(this).attr('name');
            if(witnessId != ''){
                jsObj.push(Number(witnessId));
            } else{
                $(this).closest('tr').remove();
                return;
            }
        });
        console.log(jsObj);
        if (jsObj.length > 0){
            JSUTIL.callAJAXPost('/data/AnalysisWitness/delete_multiple', JSON.stringify(jsObj), deleteRequestItemCompleteCallback);
        }
        $('.newItemInput').attr('readonly',true);
        $('#addWitnessItemRowsBtn').attr("disabled",true);
        $('#saveWitnessItemRowsBtn').hide();
        $('#editWitnessItemRowsBtn').show();
    });
    $('#allAnalysisWitnessTable').on('change', '.deleteItemCreatedEntryRow', function () {
        toggleDeleteButton('#allAnalysisWitnessTable .deleteItemCreatedEntryRow', '#deleteWitnessItemBtn');
    });
    $('#addCoresItemRowsBtn').on('click', function() {
        $('#addTransformerCorePanel').show();
        $('#saveTransformerCoreBtn').show();
        $('#editRequestPanel').hide();
    });
    $('#allTransformerCoresTable').on('click', '.deleteCoreSelect', function(){
        let currentId = $(this).attr('name');
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/data/TransformerCore/delete?id=' + currentId), deleteRequestItemCompleteCallback);
    });
    $('#allTransformerCoresTable').on('click', '.editCoreSelect', function(){
        currentCoreId = $(this).attr('name');
        $.each(currentTransformerCoreList, function(i, val){
            if(Number(currentCoreId) === val.id){
                $('.newCoreInput[name="name"]').val(val.name);
                $('.newCoreInput[name="ratedBurden"]').val(val.ratedBurden);
                $('.newCoreInput[name="accuracyClass"]').val(val.accuracyClass);
                $('.newCoreInput[name="averageLoadFactor"]').val(val.averageLoadFactor);
                $('.newCoreInput[name="minKneePointVoltage"]').val(val.minKneePointVoltage);
                $('.newCoreInput[name="maxIext"]').val(val.maxIext);
                $('.newCoreInput[name="maxRct"]').val(val.maxRct);
                $('.newCoreInput[name="adoptedRatio"]').val(val.adoptedRatio);
                $('.newCoreInput[name="sample.id"]').val(val.sample.id);
                $('.newCoreInput[name="sample.id"]').parent().find('.select2-selection__rendered').text(val.sample.sampleId);
                if(val.ratios != ""){
                    var coreRatios = JSON.parse(val.ratios);
                    $.each(coreRatios, function(i, ratio){
                        var innerHtml = '<tr class="newRatioItemEntry" name="' + ratio.id + '">' +
                            '<td><button type="button" class="btn btn-danger deleteTrSelect" disabled><i class="fa fa-trash "></i></button></td>'+
                            '<td><input type="text" name="name" class="form-control newRatioInput" value="' + ratio.name + '"/></td>' +
                            '<td><input type="text" name="value" class="form-control newRatioInput" value="' + ratio.value + '"/></td>' +
                            '</tr>';
                        $('#allCoreRatioTable').append(innerHtml);
                    })
                }
            }
        });
        $('#addTransformerCorePanel').show();
        $('#updateTransformerCoreBtn').show();
        $('#editRequestPanel').hide();
    });
    $('#allTransformerCoresTable').on('click', '.core_expand-btn', function(){
        var currentId = $(this).attr('name');
        $('.coreRatioRow[name="' + currentId + '"]').show();
        $(this).hide();
        $('.core_contract-btn[name="' + currentId + '"]').show();
    });
    $('#allTransformerCoresTable').on('click', '.core_contract-btn', function(){
        currentId = $(this).attr('name');
        $('.coreRatioRow[name="' + currentId + '"]').hide();
        $(this).hide();
        $('.core_expand-btn[name="' + currentId + '"]').show();
    });
    $('#fileInput').on('change', function (e) {
        $('#fileNameText').text(e.target.files[0].name);
        multipartFile = e.target.files[0];
    });
     $('#editRequestAccountInput').on('change', function() {
        var customerId = $('#editCustomerIdField').val();
        JSUTIL.startSpinner();
        var postUrl = JSUTIL.getUrl('/sales/customer/contacts?id=' + customerId);
        JSUTIL.callAJAXGet(postUrl, getEditAccountContactsCallback, null);
    });
    $('#processBtn').on('click', function () {
        $('#loadingError').hide();
        $('#importResults').hide();
        $('#insertedTable').empty();
        var formData = new FormData();
        formData.append('File', multipartFile);
        var objectName = $('#permissionObjectName').val();
        JSUTIL.callAJAXFilePost($('#fileForm').attr('action') + '&objectName=' + objectName, formData, afterCsvImportHandle, null);
    });
    $('#newSampleTypeSelect').on('change', function() {
        var currentVal = $(this).val();
        $('.newRequestField').hide();
        
        // Clear previous layout fields before making AJAX call
        clearPreviousLayoutFields();
        
        if (currentVal) { // Only make AJAX call if a value is selected
            postUrl = JSUTIL.getUrl('/lb/group_layout_fields2?sampleType=' + encodeURI(currentVal));
            JSUTIL.callAJAXGet(postUrl, buildAddSampleFieldsFromLayout);
        }
    });
    $('#createSampleBtn').on('click', function() {
        JSUTIL.startSpinner();
        $('.newRequestSampleInput[name="Quantity"]').val(0);
        $('#newSampleForm').attr('action', '/lb/sample/create_json?id=' + currentRequestId);
        JSUTIL.callAJAXFormPost('newSampleForm', callbackAfterNewSample);
    });
});
function getEditAccountContactsCallback(objList) {
    var innerHtml = '';
    $("#editRequestContactInput").empty();
    innerHtml += '<option value = "">--none--</option>';
    $.each(objList, function(i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.firstName + ' ' + val.lastName + '</option>';
    });
    $("#editRequestContactInput").append(innerHtml);
}
function afterCustomerSearchHandle1(response) {
    $.each(response, function (i, val) {});
    $('.serviceSelectInput3').typeahead({
        source: response,
        updater: function(selection) {
            console.info(selection)
            if(selection.id) {
                // FIX: Use the correct ID that matches your HTML
                $('#editCustomerIdField').val(selection.id);
                JSUTIL.startSpinner();
                var postUrl = '/sales/customer/contacts?id=' + selection.id;
                JSUTIL.callAJAXGet(postUrl, contactCustomer1, null);
            }
            return selection.name;
        }
    });
    $('.serviceSelectInput3').data('typeahead').source = response;
    
    // Force the typeahead to refresh its suggestions with the new data
    var currentVal = $('.serviceSelectInput3').val();
    if (currentVal.length > 0) {
        $('.serviceSelectInput3').typeahead('lookup');
    }
}
function contactCustomer1(response, selectedContactId = null){
    var innerHtml = '';
    $('#editRequestContactInput').empty(); 
    innerHtml += '<option value="">--none--</option>';
    $.each(response, function(i, val){
        innerHtml += '<option value="'+ val.id +'">'+ val.firstName +' '+ val.lastName + '</option>';
    });
    $('#editRequestContactInput').append(innerHtml);
    
    // Set selected contact if provided
    if(selectedContactId) {
        $('#editRequestContactInput').val(selectedContactId);
        $('#contactId3').val(selectedContactId);
    }
    
    $('#editRequestContactInput').on('change', function() {
        var contactId = $(this).val();  
        $('#contactId3').val(contactId);
    });
}
function clearPreviousLayoutFields() {
    $('#layoutRenderer_newSampleForm').children().not('.col-sm-6:first').remove();
}
function email_modal_sendSuccess(e) {
    console.log(e);
}
function callbackAfterGetLabParameters(objList) {
    console.log(objList);
    currentRequestItemList = objList.requestLnItemList;
    $('#allParametersTableBody').empty();
    let innerHtml = '';
    let segregatedData = buildTestSegregatedData(objList.requestLnItemList);
    
    $.each(segregatedData, function(parameterId, val) {
        console.log(val,"ddddddd");
        innerHtml += '<tr><td>';
        if (currentRequestData.requestStatus != 'New' && currentRequestData.requestStatus != 'Rejected' && currentRequestData.requestStatus != 'Sample Rejected') {
            innerHtml += '<button type="button" class="btn btn-default deleteTrSelect deleteParameterSelect" disabled><i class="fa fa-trash"></i></button>';
        } else {
            innerHtml += `<button type="button" class="btn btn-danger deleteTrSelect deleteParameterSelect" name="${parameterId}"><i class="fa fa-trash"></i></button>`;
        }
        innerHtml += '</td>';
        innerHtml += `<td>${val.parameterName}</td>
            <td>${val.testMethod}</td>
            <td>${val.specification}</td>
            <td>${val.remarks}</td>
            <td>${val.totalPrice}</td>
        </tr>`;
    });
    $('#allParametersTableBody').append(innerHtml);
    if (selectedLabSampleId === '') {
        $('#allParametersTable').hide();
    } else {
        $('#allParametersTable').show();
    }
}

function buildTestSegregatedData(objList) {
    const segregatedData = {};
    $.each(objList, function(index, item) {
        // Group by parameter ID instead of service ID
        const parameterId = item.parameter.id;
        const parameterName = item.parameter.name;
        const serviceId = item.parameter.service.id;
        const serviceName = item.parameter.service.name;
        const sequence = item.parameter.service.sequence;
        const testMethod = item.labTestMethod?.name || item.testMethod || '';
        const specification = item.specification || '';
        const remarks = item.remarks || '';
        const price = parseFloat(item.price || 0);
        
        if (!segregatedData[parameterId]) {
            segregatedData[parameterId] = {
                parameterName: parameterName,  // Store parameter name instead of service name
                serviceName: serviceName,      // Keep service name if needed
                serviceId: serviceId,          // Keep service ID if needed
                testMethod: '',
                specification: '',
                remarks: '',
                totalPrice: 0,
                sequence: sequence,
                requestItems: []
            };
        }
        
        const group = segregatedData[parameterId];
        group.requestItems.push(item);
        if (testMethod) group.testMethod = testMethod;
        if (specification) group.specification = specification;
        if (remarks) group.remarks = remarks;
        group.totalPrice += price;
    });
    
    // Sort by service sequence (you might want to sort by parameter sequence if available)
    const sortedSegregatedData = Object.fromEntries(
        Object.entries(segregatedData).sort((a, b) => a[1].sequence - b[1].sequence)
    );
    console.log(sortedSegregatedData);
    return sortedSegregatedData;
}
$('#editSaveSamplesBtn').on('click', function() {
    createSamples();
});

function createSamples() {
    let requestObj = {};
    requestObj['request'] = {};
    requestObj['samples'] = [];
    requestObj['requestId'] = currentRequestId;
    
    $('.sampleLayoutTr').each(function () {
        const currentElement = $(this);
        const isCloned = currentElement.attr('name')?.startsWith('clone_');
        let lineItem = {};
        lineItem['sample'] = {};
        lineItem['quantity'] = 0;
        
        if (isCloned) {
            lineItem['sampleId'] = '';
            lineItem['id'] = '';
        } else {
            const sampleId = currentElement.find('.editSampleInput[name="SampleId"]').text().trim();
            lineItem['sampleId'] = sampleId;
            lineItem['id'] = currentElement.find('.deleteSampleSelect').attr('name') || '';
        }
        
        // Safe way to get select value - check if element exists and handle Select2
        const sampleTypeSelect = $('#editRequestSampleTypeSelect');
        if (sampleTypeSelect.length > 0) {
            // Check if it's a Select2 element
            if (sampleTypeSelect.hasClass('select2-hidden-accessible')) {
                lineItem['sample']['type'] = sampleTypeSelect.select2('val');
            } else {
                lineItem['sample']['type'] = sampleTypeSelect.val();
            }
        } else {
            lineItem['sample']['type'] = ''; // Default value if element not found
        }
        
        $.each(currentSampleLayoutFields, function (i, field) {
            const inputField = currentElement.find('.editSampleInput[name="' + field.name + '"]');
            
            // Check if the input field exists before trying to get its value
            if (inputField.length > 0) {
                let value;
                
                // Handle different input types safely
                if (inputField.hasClass('select2-hidden-accessible')) {
                    // It's a Select2 element
                    value = inputField.select2('val');
                } else if (inputField.is('select')) {
                    // It's a regular select element
                    value = inputField.val();
                } else if (inputField.is('input') || inputField.is('textarea')) {
                    // It's a regular input or textarea
                    value = inputField.val();
                } else {
                    // It might be a div or span with text content
                    value = inputField.text().trim();
                }
                
                if (value) {
                    const key = JSUTIL.firstLower(field.name);
                    if (field.name.indexOf('Time') >= 0 || field.name.indexOf('DrawnDate') >= 0) {
                        lineItem['sample'][key] = JSUTIL.getDatabaseDateTime(value);
                    } else if (field.name.indexOf('Date') >= 0) {
                        lineItem['sample'][key] = JSUTIL.toDatabaseDate(value);
                    } else {
                        lineItem['sample'][key] = value;
                    }
                }
            }
        });
        
        requestObj['samples'].push(lineItem);
    });
    
    console.log(requestObj);
    
    if (requestObj.samples.length > 0) {
        const postUrl = JSUTIL.getUrl('/lb/update_samples');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(requestObj), saveUpdateSamplesCallback);
    } else {
        location.reload();
    }
}
function buildAddSampleFieldsFromLayout(response) {
    console.log(response);
    currentSampleLayoutFields = response.sampleLayout;
    clearPreviousLayoutFields();
    if (response.sampleLayout && response.sampleLayout.length > 0) {
        var innerHtml = LAYOUT.buildLayout(response.sampleLayout, 'form', 'newRequestSampleInput', 'layoutRenderer_newSampleForm');
        $('#layoutRenderer_newSampleForm').append(innerHtml);
        $(".select2").select2();
        JSUTIL.reinitializeInputTypes();
    }
}
function buildSampleEditFieldsFromLayout(objList){
    console.log(objList);
    currentSampleLayoutFields = objList.sampleLayout
    $('#allSamplesTableHeader').empty();
    var innerHtml2 = '<tr><th></th><th>Sample Id</th>';
    $.each(objList.sampleLayout, function(i, val){
        innerHtml2 += `<th>${val.label}</th>`;
    });
    innerHtml2 += '</tr>';
    $('#allSamplesTableHeader').append(innerHtml2);
    $('#allSamplesTable').empty();
    var innerHtml = '';
    $.each(currentSampleList, function(i,val){
        if(val.type === $('#editRequestSampleTypeSelect').val()){
            innerHtml += `<tr class="sampleLayoutTr" name="${val.id}"><td>`;
            if (currentRequestData.requestStatus != 'New' && currentRequestData.requestStatus != 'Rejected' && currentRequestData.requestStatus != 'Sample Rejected') {
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect deleteSampleSelect" disabled style="margin-right: 5px"><i class="fa fa-trash"></i></button>';
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect cloneSampleSelect" disabled style="margin-right: 5px" title="Clone Sample"><i class="fa fa-copy"></i></button>';
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect quickCloneSampleSelect" disabled title="Copy In Next"><i class="fa fa-arrow-down"></i></button>';
            } else {
                innerHtml += '<button type="button" class="btn btn-danger deleteTrSelect deleteSampleSelect" name="' + val.id + '" disabled style="margin-right: 5px"><i class="fa fa-trash"></i></button>';
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect cloneSampleSelect" name="' + val.id + '" disabled style="margin-right: 5px" title="Clone Sample"><i class="fa fa-copy"></i></button>';
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect quickCloneSampleSelect" name="' + val.id + '" disabled title="Copy In Next"><i class="fa fa-arrow-down"></i></button>';
            }
            innerHtml += `</td><td class="editSampleInput" name="SampleId">${val.sampleId}</td>`;
            innerHtml += LAYOUT.buildLayout(objList.sampleLayout, 'table', 'editSampleInput');
            innerHtml += '</tr>';
        }
    });
    $('#allSamplesTable').append(innerHtml);
    $(".select2").select2();
    JSUTIL.reinitializeInputTypes();
    populateSampleLayoutFields(currentSampleList);
    $('.editSampleInput').attr('disabled', 'disabled');
}
function populateSampleLayoutFields(sampleList){
    console.log(sampleList);
    $.each(sampleList, function(i, val){
        if(val.type === $('#editRequestSampleTypeSelect').val()){
            $.each(currentSampleLayoutFields, function (i, field) {
                let currentFieldVal = val[JSUTIL.lowerCaseFirstLetter(field.name)];
                if (!field.type || (field.type.indexOf('Text') >= 0 || field.type.indexOf('Number') >= 0)) {
                    $('.sampleLayoutTr[name="' + val.id + '"]').find('.editSampleInput[name="' + field.name + '"]').val(currentFieldVal);
                }
                else if (field.type && field.type.indexOf('Date') >= 0 && field.type.indexOf('DateTime') < 0) {
                    $('.sampleLayoutTr[name="' + val.id + '"]').find('.editSampleInput[name="' + field.name + '"]').val(JSUTIL.getDate(currentFieldVal));
                }
                else if (field.type && field.type.indexOf('DateTime') >= 0) {
                    $('.sampleLayoutTr[name="' + val.id + '"]').find('.editSampleInput[name="' + field.name + '"]').val(JSUTIL.getDateTime(currentFieldVal));
                }
                else if (field.type && field.type.indexOf('Picklist') >= 0) {
                    $('.sampleLayoutTr[name="' + val.id + '"]').find('.editSampleInput[name="' + field.name + '"]').select2('val', currentFieldVal);
                }
            });
        }
    });
}
function toggleDeleteButton(checkboxSelector, buttonSelector) {
    const isChecked = $(checkboxSelector).is(':checked');
    $(buttonSelector).prop('disabled', !isChecked);
}
function deleteSampleRequestCallback() {
    var postUrl = JSUTIL.getUrl('/lb/delete?id=' + currentRequestId);
    JSUTIL.callAJAXGet(postUrl, deleteRequestCompleteCallback);
}
function hardDeleteSampleRequestCallback() {
    var postUrl = JSUTIL.getUrl('/lb/delete_no_trail?id=' + currentRequestId);
    JSUTIL.callAJAXGet(postUrl, deleteRequestCompleteCallback);
}
function getAuditTrailCallback(response) {
    $("#auditTrailModalTable").empty();
    var innerHtml = '';
    $.each(response, function(i, val) {
        innerHtml += '<tr>' +
            '<td>' + JSUTIL.getDateTime(val.createdDate) + '</td>' +
            '<td>' + val.employee.name + '</td>' +
            '<td>Record ' + val.type + '</td>' +
            '</tr>';
    });
    $("#auditTrailModalTable").append(innerHtml);
    $('#auditTrailModal').modal('show');
}
function callbackAfterGenerateULR(response) {
    if (response && response.ULR) {
        var ulrNumber = response.ULR;
        $("#urlDisplay").text("ULR: " + ulrNumber);
        $('#printGenerateULRBtn').attr('disabled', 'disabled');
    } else {
        console.error("ULR number generation failed");
    }
    JSUTIL.stopSpinner();
}

function deleteRequestCompleteCallback() {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/app/lab/sample_inward');
}
function toQcCallback() {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/app/lab/sample_inward');
}
function createProformaInvoiceCallback(data) {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/sales/proforma/invoice?id=' + data);
}
function deleteLabSampleCallback() {
    if (currentRequestItemId && currentRequestItemId.includes('clone')) {
        $('tr[name="' + currentRequestItemId + '"]').remove();
        JSUTIL.stopSpinner();
    } else {
        var postUrl = JSUTIL.getUrl('/data/LabSample/delete?id=' + currentRequestItemId);
        JSUTIL.callAJAXGet(postUrl, deleteRequestItemCompleteCallback);
    }
}
function deleteSampleRequestItemCallback() {
    var jsObj = [];
    $.each(currentRequestItemList, function(i,val){
        if(Number(currentTestItemId) === val.parameter.service.id){
            jsObj.push(Number(val.id));
        }
    })
    console.log(jsObj);
    var postUrl = JSUTIL.getUrl('/data/LabSampleRequestLineItem/delete_multiple');
    JSUTIL.callAJAXPost(postUrl, JSON.stringify(jsObj), deleteRequestItemCompleteCallback);
}
function deleteRequestItemCompleteCallback(response) {
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function afterCsvImportHandle(response) {
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function saveSampleRequestUpdateCallback(response){
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function saveUpdateSamplesCallback(response){
    console.log(response);
    
    // Check if the response indicates success
    if (response && (response.success !== false)) {
        // Reload the page on successful save
        location.reload();
        return;
    }
    
    // If you still want to continue with the original flow, uncomment below:
    /*
    var postUrl = ('/data/LabSample/list');
    var conditions = {
        "conditions":[`Request.Id = ${currentRequestId}`],
        "fields":"SampleId;Type;DrawnBy;SampleCondition;CreatedDate;DrawnDate;EnvironmentCondition;Field1;Field2;Field3;Field4;Field5;Field6;Field7;GivenBy;HasLeakage;ManufacturingDate;Method;ModifiedDate;Name;Packaging;Quantity;Request.Id;ReceivedBy;ReceivedDate;ReferenceMethod;Remarks;SampleStatus;SamplingCharge;SamplingLocation;ShelfLife;Unit",
        "logic":"{0}"
    }
    JSUTIL.callAJAXPost(postUrl,JSON.stringify(conditions),getSampleGroupData);
    */
}
function saveAnalysisWitnessesCallBack(response){
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function callbackAfterSaveFieldDataReadings(response){
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function callbackAfterNewSample(response){
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function getSampleGroupData(response){
    console.log(response);
    currentSampleList = response;
    $('#allSamplesTable').empty();
    $('#sampleSelectionForParameters').empty();
    
    var innerHtml = '';
    let SampleOptions = '<option value="">--none--</option>';
    console.log(currentSampleLayoutFields);
    
    $.each(response, function(i,val){
        SampleOptions += `<option value="${val.id}">${val.sampleId}</option>`;
        let currentSampleType = '';
        const sampleTypeSelect = $('#editRequestSampleTypeSelect');
        if (sampleTypeSelect.length > 0) {
            if (sampleTypeSelect.hasClass('select2-hidden-accessible')) {
                currentSampleType = sampleTypeSelect.select2('val');
            } else {
                currentSampleType = sampleTypeSelect.val();
            }
        }

        if(val.type === currentSampleType){
            innerHtml += `<tr class="sampleLayoutTr" name="${val.id}"><td>`;
            if (currentRequestData.requestStatus != 'New' && currentRequestData.requestStatus != 'Rejected' && currentRequestData.requestStatus != 'Sample Rejected') {
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect deleteSampleSelect" disabled style="margin-right: 5px"><i class="fa fa-trash"></i></button>';
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect cloneSampleSelect" disabled style="margin-right: 5px" title="Clone Sample"><i class="fa fa-copy"></i></button>';
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect quickCloneSampleSelect" disabled title="Copy In Next"><i class="fa fa-arrow-down"></i></button>';
            } else {
                innerHtml += '<button type="button" class="btn btn-danger deleteTrSelect deleteSampleSelect" name="' + val.id + '" disabled style="margin-right: 5px"><i class="fa fa-trash"></i></button>';
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect cloneSampleSelect" name="' + val.id + '" disabled style="margin-right: 5px" title="Clone Sample"><i class="fa fa-copy"></i></button>';
                innerHtml += '<button type="button" class="btn btn-white deleteTrSelect quickCloneSampleSelect" name="' + val.id + '" disabled title="Copy In Next"><i class="fa fa-arrow-down"></i></button>';
            }
            innerHtml += `</td><td class="editSampleInput" name="SampleId">${val.sampleId}</td>`;
            innerHtml += LAYOUT.buildLayout(currentSampleLayoutFields, 'table', 'editSampleInput');
            innerHtml += '</tr>';
        }
    });
    
    $('#sampleSelectionForParameters').append(SampleOptions);
    $('#allSamplesTable').append(innerHtml);
    populateSampleLayoutFields(response);
    $('.editSampleInput').attr('disabled', 'disabled');
    
    $('#editSaveSamplesBtn').hide();
    $('#editSamplesBtn').show();
    $('#editRequestSampleTypeSelect').prop('disabled', false);
}
