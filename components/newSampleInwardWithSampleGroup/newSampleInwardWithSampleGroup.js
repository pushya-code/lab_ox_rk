var sampleTestMap = {};
var currentSampleRowIndex; 
let contactDropdownClicked = false;
$(document).ready(function(){
    btnClicked = '';
    $('.showAllRequestsOnCancel').on('click', function() {
        $('#addWitnessItemRowsBtn').prop("disabled", true);
        $('.editRecordInput').prop("disabled", true);
        $('.editRecordInput').prop("readonly", true);
        $('.selectSearchInputAutoComplete').prop("readonly", true);
        $('#allParametersTable').hide();
        $('#allFieldDataTable').hide();
        $('.labControlBtn').hide();
        $('.statusControlBtn').hide();
        $('#newRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#editSaveSamplesBtn').hide();
        $('#allRequestPanel').show();
        $('.cloneFromRequestBtn').show();
        $('.createInvoiceFromRequestsBtn').show();
        $('#analysisWitnessTab').hide();
        $('#transformerCoresTab').hide();
        var url = new URL(window.location.href);
        if (url.searchParams.has('id')) {
            url.searchParams.delete('id');
            history.replaceState(null, '', url.pathname + url.search);
        }
    });
    $('#createRequestBtn').on('click', function() {
        JSUTIL.startSpinner();
        createSampleRequest();
    });
    $('#newRequestSampleTypeSelect').on('change', function() {
        var currentVal = $(this).val();
        $('.newRequestField').hide();
        postUrl = JSUTIL.getUrl('/lb/group_layout_fields?sampleType=' + encodeURI(currentVal));
        JSUTIL.callAJAXGet(postUrl, buildFieldsFromLayout);
    });
    $('.serviceSelectInput1').on('keyup', function() {
        var searchParam = $('.serviceSelectInput1').val();
        if(searchParam.length > 2) {
            var getUrl = JSUTIL.getUrl('/sales/customer/search?searchParam=' + searchParam);
            JSUTIL.callAJAXGet(getUrl, afterCustomerSearchHandle);
        }
    });
    $('.serviceSelectInput1').typeahead({
        source: [],  
        updater: function(selection) {
            console.info(selection);
            if(selection.id) {
                // FIX: Use the correct ID that matches your HTML
                $('#customerIdField').val(selection.id);
                JSUTIL.startSpinner();
                var postUrl = '/sales/customer/contacts?id=' + selection.id;
                JSUTIL.callAJAXGet(postUrl, contactCustomer, null);
            }
            return selection.name;
        }
    });
    $('#addSampleRowsBtn').on('click', function() {
        buildTableBody(currentSampleLayoutFields);
    });
    $('#addSamplesTable').on('click', '.selectSampleTest', function() {
        currentSampleRowIndex = $(this).closest('tr').data('row-index');
        $('#addSampleTestTable').empty();
        if (sampleTestMap[currentSampleRowIndex]) {
            let sampleTests = sampleTestMap[currentSampleRowIndex];
            $.each(sampleTests, function(index, rowData){
                var tableHtml = `<tr class="newTestEntry">
                    <td>
                        <select class="select2 form-control selectSampleTestInput" name="${index}">
                            <option value="">--none--</option>`;
                $.each(testList, function(i, val) {
                    var selected = Number(rowData.testId) === val.id ? 'selected' : '';
                    tableHtml += `<option value="${val.id}" ${selected}>${val.name}</option>`;
                });
                tableHtml += `</select>
                    </td>
                    <td>
                        <select class="select2 form-control selectSampleTestMethodInput" name="${index}">
                            <option value="">--none--</option>`;
                tableHtml += `</select>
                    </td>
                    <td>
                        <input type="number" class="form-control sampleTestNumberOfReadings" name="${index}" value="${rowData.numberOfReadings}">
                    </td>
                </tr>`;
                $('#addSampleTestTable').append(tableHtml);
                fetchTestMethods(rowData.testId, index, rowData.testMethodId);
            });
        } else {
            var tableHtml = `<tr class="newTestEntry">
                <td>
                    <select class="select2 form-control selectSampleTestInput" name="0">
                        <option value="">--none--</option>`;
            $.each(testList, function(i, val) {
                tableHtml += `<option value="${val.id}">${val.name}</option>`;
            });
            tableHtml += `</select>
                </td>
                <td>
                    <select class="select2 form-control selectSampleTestMethodInput" name="0">
                        <option value="">--none--</option>
                    </select>
                </td>
                <td>
                    <input type="number" class="form-control sampleTestNumberOfReadings" name="0">
                </td>
            </tr>`;
            $('#addSampleTestTable').append(tableHtml);
        }
        $('.select2').select2();
        $('#selectSampleTestModal').modal('show');
    });
});
function buildFieldsFromLayout(response){
    console.log(response);
    
    // Always clear existing layout fields first, regardless of whether new fields exist
    $('#layoutRenderer_form .layoutRenderer_element').remove();
    
    layoutFields = response.layoutFields;
    currentSampleLayoutFields = response.sampleLayout;
    
    // Only build new layout if layoutFields exist and have content
    if(response.layoutFields && response.layoutFields.length > 0) {
        var innerHtml = LAYOUT.buildLayout(response.layoutFields, 'form', 'newRequestFieldInput', 'layoutRenderer_form');
        $('#layoutRenderer_form').append(innerHtml);
        $(".select2").select2();
        JSUTIL.reinitializeInputTypes();
    }
    
    // Handle sample layout table - always show fixed columns
    var innerHtml = '';
    $('#addSamplesTable').empty();
    $('#addSamplesTableHeader').empty();
    
    // Always add fixed columns first
    innerHtml += '<tr><th></th><th>Sample Quantity</th><th>Unit</th>';
    
    // Add dynamic columns if sample layout exists
    if(response.sampleLayout && response.sampleLayout.length > 0){
        $.each(response.sampleLayout, function(i, val) {
            innerHtml += '<th>'+ val.label + '</th>';
        });
    }
    
    innerHtml += '</tr>';
    $("#addSamplesTableHeader").append(innerHtml);
    
    // Build table body - pass empty array if no sample layout
    buildTableBody(response.sampleLayout || []);
}
function afterCustomerSearchHandle(response) {
    $.each(response, function (i, val) {});
    $('.serviceSelectInput1').typeahead({
        source: response,
        updater: function(selection) {
            console.info(selection)
            if(selection.id) {
                // FIX: Use the correct ID that matches your HTML
                $('#customerIdField').val(selection.id);
                JSUTIL.startSpinner();
                var postUrl = '/sales/customer/contacts?id=' + selection.id;
                JSUTIL.callAJAXGet(postUrl, contactCustomer, null);
            }
            return selection.name;
        }
    });
    $('.serviceSelectInput1').data('typeahead').source = response;
    
    // Force the typeahead to refresh its suggestions with the new data
    var currentVal = $('.serviceSelectInput1').val();
    if (currentVal.length > 0) {
        $('.serviceSelectInput1').typeahead('lookup');
    }
}
function contactCustomer(response){
    console.log("ronitResponse",response)
    var innerHtml = '';
    $('#requestContactInput').empty(); 
    innerHtml += '<option value="">--none--</option>';
    $.each(response, function(i, val){
        innerHtml += '<option value="'+ val.id +'">'+ val.firstName +' '+ val.lastName + '</option>';
    });
    $('#requestContactInput').append(innerHtml);
    $('#requestContactInput').on('change', function() {
        var contactId = $(this).val();  
        $('#contactId').val(contactId);
    });
}
function createSampleRequest() {
    let requestObj = {};
    requestObj['request'] = {};
    requestObj['samples'] = [];
    requestObj['request']['sampleType'] = $('.requestInputRequiredField[name="SampleType"]').val();
    
    // This will now get the correct value
    requestObj['customer'] = $('#customerIdField').val();
    
    requestObj['contact'] = $('.requestInputRequiredField[name="Contact.Id"]').val();
    requestObj['request']['receivedDate'] = JSUTIL.toDatabaseDate($('.requestInputRequiredField[name="ReceivedDate"]').val());
    console.log('Customer ID being sent:', requestObj['customer']);
    $.each(layoutFields, function(i, val) {
        if(val.name.indexOf('Time') >= 0 || val.name.indexOf('DrawnDate') >= 0) {
            requestObj['request'][JSUTIL.firstLower(val.name)] = JSUTIL.getDatabaseDateTime($('.newRequestFieldInput[name="' + val.name + '"]').val());
        } else if(val.name.indexOf('Date') >= 0) {
            requestObj['request'][JSUTIL.firstLower(val.name)] = JSUTIL.toDatabaseDate($('.newRequestFieldInput[name="' + val.name + '"]').val());
        } else {
            requestObj['request'][JSUTIL.firstLower(val.name)] = $('.newRequestFieldInput[name="' + val.name + '"]').val();
        }
    });
    
    if($('.requestInputRequiredField[name="GenerateUniqueNumber"]').is(':checked')) {
        requestObj['request']['generateUniqueNumber'] = true;
    }
    
    $('.newSampleEntry').each(function() {
        var rowIndex = $(this).data('row-index');
        if($(this).find('.requestSample[name="Quantity"]').val()) {
            let lineItem = {};
            lineItem['sampleId'] = 'Autogenerated';
            lineItem['quantity'] = $(this).find('.requestSample[name="Quantity"]').val();
            lineItem['unit'] = $(this).find('.requestSample[name="Unit"]').val();
            lineItem['tests'] = sampleTestMap[rowIndex];
            let currentElement = $(this);
            lineItem['sample'] = {};
            $.each(currentSampleLayoutFields, function(i, val) {
                if(val.name.indexOf('Time') >= 0 || val.name.indexOf('DrawnDate') >= 0) {
                    lineItem['sample'][JSUTIL.firstLower(val.name)] = JSUTIL.getDatabaseDateTime(currentElement.find('.requestSample[name="' + val.name + '"]').val());
                } else if(val.name.indexOf('Date') >= 0 || val.name.indexOf('SampleGivenBy') >= 0) {
                    lineItem['sample'][JSUTIL.firstLower(val.name)] = JSUTIL.toDatabaseDate(currentElement.find('.requestSample[name="' + val.name + '"]').val());
                } else {
                    lineItem['sample'][JSUTIL.firstLower(val.name)] = currentElement.find('.requestSample[name="' + val.name + '"]').val();
                }
            });
            requestObj['samples'].push(lineItem);
        }
    });
    
    console.log('Final requestObj:', requestObj);
    
    if(requestObj.customer && requestObj.customer !== '') {
        var postUrl = JSUTIL.getUrl('/lb/create_sample_request');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(requestObj), saveSampleRequestCallback);
    } else {
        JSUTIL.stopSpinner();
        JSUTIL.buildErrorModal('Please select a Customer.');
    }
}

function saveSampleRequestCallback(response) {
    console.log(response);
    JSUTIL.redirectTo('/app/lab/sample_inward');
}
function fetchTestMethods(testId, index, selectedMethodId) {
    $(`.selectSampleTestMethodInput[name="${index}"]`).empty();
    var postUrl = JSUTIL.getUrl('/lb/services/service_testmethods?id=' + testId);
    JSUTIL.callAJAXGet(postUrl, function(response){
        let innerHtml = '<option value="">--none--</option>';
            $.each(response, function(i, method){
                innerHtml += `<option value="${method.id}">${method.name}</option>`;
            });
        $(`.selectSampleTestMethodInput[name="${index}"]`).append(innerHtml);
        $(`.selectSampleTestMethodInput[name="${index}"]`).select2('val', selectedMethodId);
    }, function(response){ console.log(response); })
}